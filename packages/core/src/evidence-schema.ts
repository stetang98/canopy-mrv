import type {
  ConflictSeverity,
  EvidenceBundle,
  EvidenceConflict,
  ReportingPeriod
} from "./types.js";

export function assertEvidenceBundle(value: unknown): asserts value is EvidenceBundle {
  const evidence = expectRecord(value, "evidence");

  assertNonEmptyString(evidence.projectId, "projectId");
  assertNonEmptyString(evidence.projectName, "projectName");
  assertNonEmptyString(evidence.region, "region");
  assertNonEmptyString(evidence.methodology, "methodology");
  assertReportingPeriod(evidence.reportingPeriod);
  assertIsoDate(evidence.submittedAt, "submittedAt");
  assertSafeNonNegativeInteger(evidence.requestedCredits, "requestedCredits");
  assertSatellite(evidence.satellite);
  assertClimate(evidence.climate);
  assertAuditor(evidence.auditor);
  assertRegistry(evidence.registry);
  assertCommunity(evidence.community);
  assertConflicts(evidence.conflicts);
}

export function parseEvidenceBundle(value: unknown): EvidenceBundle {
  assertEvidenceBundle(value);
  return value;
}

function assertReportingPeriod(value: unknown): asserts value is ReportingPeriod {
  const period = expectRecord(value, "reportingPeriod");
  assertIsoDate(period.start, "reportingPeriod.start");
  assertIsoDate(period.end, "reportingPeriod.end");

  if (Date.parse(period.start as string) > Date.parse(period.end as string)) {
    throw new Error("reportingPeriod.start must be before reportingPeriod.end");
  }
}

function assertSatellite(value: unknown): void {
  const satellite = expectRecord(value, "satellite");
  assertNonEmptyString(satellite.provider, "satellite.provider");
  assertNumberRange(satellite.baselineNdvi, "satellite.baselineNdvi", -1, 1);
  assertNumberRange(satellite.currentNdvi, "satellite.currentNdvi", -1, 1);
  assertNumberRange(
    satellite.canopyCoverChangePercent,
    "satellite.canopyCoverChangePercent",
    -100,
    100
  );
  assertNumberRange(satellite.cloudCoverPercent, "satellite.cloudCoverPercent", 0, 100);
  assertSafeNonNegativeInteger(satellite.sampleCount, "satellite.sampleCount");
}

function assertClimate(value: unknown): void {
  const climate = expectRecord(value, "climate");
  assertNumberRange(climate.rainfallPercentOfNormal, "climate.rainfallPercentOfNormal", 0, 300);
  assertBoolean(climate.stormAnomalyFlag, "climate.stormAnomalyFlag");
  assertBoolean(climate.droughtAlert, "climate.droughtAlert");
}

function assertAuditor(value: unknown): void {
  const auditor = expectRecord(value, "auditor");
  assertNonEmptyString(auditor.name, "auditor.name");
  assertNumberRange(auditor.confidence, "auditor.confidence", 0, 1);
  assertIsoDate(auditor.siteVisitDate, "auditor.siteVisitDate");
  assertSafeNonNegativeInteger(auditor.issuesFound, "auditor.issuesFound");
}

function assertRegistry(value: unknown): void {
  const registry = expectRecord(value, "registry");
  assertString(registry.baselineDocumentHash, "registry.baselineDocumentHash");
  assertBoolean(registry.landTitleVerified, "registry.landTitleVerified");
  assertBoolean(registry.methodologyDocumented, "registry.methodologyDocumented");

  if (
    registry.doubleIssuanceCheck !== "clear" &&
    registry.doubleIssuanceCheck !== "possible_duplicate"
  ) {
    throw new Error("registry.doubleIssuanceCheck must be clear or possible_duplicate");
  }
}

function assertCommunity(value: unknown): void {
  const community = expectRecord(value, "community");
  assertBoolean(community.stewardshipAgreement, "community.stewardshipAgreement");
  assertSafeNonNegativeInteger(community.complaintCount, "community.complaintCount");
}

function assertConflicts(value: unknown): asserts value is EvidenceConflict[] {
  if (!Array.isArray(value)) {
    throw new Error("conflicts must be an array");
  }

  for (const [index, conflict] of value.entries()) {
    const item = expectRecord(conflict, `conflicts[${index}]`);
    assertConflictSeverity(item.severity, `conflicts[${index}].severity`);
    assertNonEmptyString(item.source, `conflicts[${index}].source`);
    assertNonEmptyString(item.message, `conflicts[${index}].message`);
  }
}

function assertConflictSeverity(
  value: unknown,
  label: string
): asserts value is ConflictSeverity {
  if (value !== "minor" && value !== "major") {
    throw new Error(`${label} must be minor or major`);
  }
}

function expectRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }

  return value as Record<string, unknown>;
}

function assertNonEmptyString(value: unknown, label: string): asserts value is string {
  assertString(value, label);

  if (value.trim().length === 0) {
    throw new Error(`${label} must be non-empty`);
  }
}

function assertString(value: unknown, label: string): asserts value is string {
  if (typeof value !== "string") {
    throw new Error(`${label} must be a string`);
  }
}

function assertBoolean(value: unknown, label: string): asserts value is boolean {
  if (typeof value !== "boolean") {
    throw new Error(`${label} must be a boolean`);
  }
}

function assertIsoDate(value: unknown, label: string): asserts value is string {
  assertNonEmptyString(value, label);

  if (!Number.isFinite(Date.parse(value))) {
    throw new Error(`${label} must be a valid date`);
  }
}

function assertNumberRange(
  value: unknown,
  label: string,
  minimum: number,
  maximum: number
): asserts value is number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new Error(`${label} must be between ${minimum} and ${maximum}`);
  }
}

function assertSafeNonNegativeInteger(value: unknown, label: string): asserts value is number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 0
  ) {
    throw new Error(`${label} must be a non-negative safe integer`);
  }
}
