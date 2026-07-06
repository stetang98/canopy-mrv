import { hashCanonical } from "./hash.js";
import { assertEvidenceBundle } from "./evidence-schema.js";
import type {
  AssessmentReport,
  EvidenceBundle,
  ScoreBreakdown,
  Verdict
} from "./types.js";

export function assessEvidence(evidence: EvidenceBundle): AssessmentReport {
  assertEvidenceBundle(evidence);

  const breakdown = scoreEvidence(evidence);
  const riskFlags = getRiskFlags(evidence);
  const score = clampScore(
    breakdown.vegetation +
      breakdown.rainfall +
      breakdown.auditor +
      breakdown.registry +
      breakdown.freshness -
      breakdown.penalties
  );
  const verdict = chooseVerdict(score, riskFlags);
  const suggestedCredits = verdict === "ISSUE" ? evidence.requestedCredits : 0;
  const reasons = buildReasons(evidence, breakdown, score, verdict, riskFlags);
  const evidenceHash = hashCanonical(evidence);
  const contractScore = Math.round(score);

  const reportPayload = {
    projectId: evidence.projectId,
    projectName: evidence.projectName,
    region: evidence.region,
    methodology: evidence.methodology,
    reportingPeriod: evidence.reportingPeriod,
    assessedAt: evidence.submittedAt,
    evidenceHash,
    score,
    contractScore,
    verdict,
    suggestedCredits,
    requestedCredits: evidence.requestedCredits,
    riskFlags,
    reasons,
    breakdown
  };

  return {
    ...reportPayload,
    reportHash: hashCanonical(reportPayload)
  };
}

function scoreEvidence(evidence: EvidenceBundle): ScoreBreakdown {
  const ndviGain = Math.max(
    0,
    evidence.satellite.currentNdvi - evidence.satellite.baselineNdvi
  );
  const vegetationFromNdvi = Math.min(22, (ndviGain / 0.25) * 22);
  const vegetationFromCanopy = Math.min(
    10,
    (Math.max(0, evidence.satellite.canopyCoverChangePercent) / 18) * 10
  );
  const vegetationFromSamples =
    evidence.satellite.sampleCount >= 12 && evidence.satellite.cloudCoverPercent <= 20
      ? 3
      : evidence.satellite.sampleCount >= 6
        ? 1
        : 0;

  const rainfallDistance = Math.abs(100 - evidence.climate.rainfallPercentOfNormal);
  const rainfallBase = Math.max(0, 15 - rainfallDistance * 0.35);
  const rainfall = Math.max(
    0,
    rainfallBase -
      (evidence.climate.droughtAlert ? 4 : 0) -
      (evidence.climate.stormAnomalyFlag ? 3 : 0)
  );

  const auditorConfidence = Math.max(0, Math.min(1, evidence.auditor.confidence));
  const auditor = Math.max(
    0,
    auditorConfidence * 25 - Math.min(10, evidence.auditor.issuesFound * 3)
  );

  const registry =
    (hasText(evidence.registry.baselineDocumentHash) ? 3 : 0) +
    (evidence.registry.landTitleVerified ? 3 : 0) +
    (evidence.registry.methodologyDocumented ? 2 : 0) +
    (evidence.registry.doubleIssuanceCheck === "clear" ? 2 : 0);

  const freshness = scoreFreshness(evidence.submittedAt, evidence.auditor.siteVisitDate);
  const penalties = conflictPenalty(evidence);

  return {
    vegetation: round(vegetationFromNdvi + vegetationFromCanopy + vegetationFromSamples),
    rainfall: round(rainfall),
    auditor: round(auditor),
    registry: round(registry),
    freshness: round(freshness),
    penalties: round(penalties)
  };
}

function scoreFreshness(submittedAt: string, siteVisitDate: string): number {
  const submittedTime = Date.parse(submittedAt);
  const siteVisitTime = Date.parse(siteVisitDate);

  if (!Number.isFinite(submittedTime) || !Number.isFinite(siteVisitTime)) {
    return 0;
  }

  const days = Math.max(0, (submittedTime - siteVisitTime) / 86_400_000);

  if (days <= 45) {
    return 10;
  }

  if (days <= 120) {
    return 7;
  }

  if (days <= 240) {
    return 4;
  }

  return 0;
}

function conflictPenalty(evidence: EvidenceBundle): number {
  const totalPenalty = evidence.conflicts.reduce((total, conflict) => {
    return total + (conflict.severity === "major" ? 40 : 8);
  }, 0);

  return Math.min(40, totalPenalty);
}

function getRiskFlags(evidence: EvidenceBundle): string[] {
  const flags = new Set<string>();

  if (evidence.conflicts.some((conflict) => conflict.severity === "major")) {
    flags.add("major-conflict");
  }

  if (evidence.conflicts.some((conflict) => conflict.severity === "minor")) {
    flags.add("minor-conflict");
  }

  if (evidence.registry.doubleIssuanceCheck !== "clear") {
    flags.add("duplicate-issuance-risk");
  }

  if (
    !hasText(evidence.registry.baselineDocumentHash) ||
    !evidence.registry.methodologyDocumented ||
    !evidence.registry.landTitleVerified
  ) {
    flags.add("missing-core-evidence");
  }

  if (!evidence.registry.landTitleVerified) {
    flags.add("land-title-unverified");
  }

  if (!evidence.community.stewardshipAgreement) {
    flags.add("stewardship-missing");
  }

  if (evidence.satellite.sampleCount < 6 || evidence.satellite.cloudCoverPercent > 35) {
    flags.add("weak-satellite-sample");
  }

  return Array.from(flags);
}

function chooseVerdict(score: number, riskFlags: string[]): Verdict {
  if (
    score < 55 ||
    riskFlags.includes("major-conflict") ||
    riskFlags.includes("duplicate-issuance-risk") ||
    riskFlags.includes("missing-core-evidence")
  ) {
    return "FREEZE";
  }

  if (score >= 75 && riskFlags.length === 0) {
    return "ISSUE";
  }

  return "REVIEW";
}

function buildReasons(
  evidence: EvidenceBundle,
  breakdown: ScoreBreakdown,
  score: number,
  verdict: Verdict,
  riskFlags: string[]
): string[] {
  const reasons = [
    `Vegetation recovery contributed ${breakdown.vegetation}/35 from NDVI and canopy-cover gains.`,
    `Climate consistency contributed ${breakdown.rainfall}/15 with rainfall at ${evidence.climate.rainfallPercentOfNormal}% of normal.`,
    `Auditor confidence contributed ${breakdown.auditor}/25 from ${evidence.auditor.name}.`,
    `Registry completeness contributed ${breakdown.registry}/10.`,
    `Freshness contributed ${breakdown.freshness}/10 based on the latest site visit.`,
    `Total MRV score is ${score}/100, producing ${verdict}.`
  ];

  for (const conflict of evidence.conflicts) {
    reasons.push(`${capitalize(conflict.severity)} conflict from ${conflict.source}: ${conflict.message}`);
  }

  if (riskFlags.includes("duplicate-issuance-risk")) {
    reasons.push("Registry cross-check indicates possible duplicate issuance.");
  }

  if (riskFlags.includes("missing-core-evidence")) {
    reasons.push("Core registry evidence is missing, so issuance must be frozen.");
  }

  if (verdict === "ISSUE") {
    reasons.push(`Agent recommends issuing ${evidence.requestedCredits} demo carbon credits.`);
  }

  if (verdict === "REVIEW") {
    reasons.push("Agent routes the project to manual review and issues zero credits.");
  }

  if (verdict === "FREEZE") {
    reasons.push("Agent freezes issuance and records zero credits until remediation.");
  }

  return reasons;
}

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, round(score)));
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

function capitalize(value: string): string {
  return `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`;
}

function hasText(value: string): boolean {
  return value.trim().length > 0;
}
