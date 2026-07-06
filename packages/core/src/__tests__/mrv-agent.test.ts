import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { hashCanonical } from "../hash.js";
import { assessEvidence } from "../mrv-agent.js";
import type { EvidenceBundle } from "../types.js";

function fixture(name: string): EvidenceBundle {
  const filePath = fileURLToPath(
    new URL(`../../../../fixtures/evidence/${name}`, import.meta.url)
  );
  return JSON.parse(readFileSync(filePath, "utf8")) as EvidenceBundle;
}

function reverseKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(reverseKeys);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .reverse()
        .map(([key, nested]) => [key, reverseKeys(nested)])
    );
  }

  return value;
}

describe("MRV agent", () => {
  it("issues credits for the clean mangrove evidence bundle", () => {
    const evidence = fixture("mangrove-clean.json");
    const report = assessEvidence(evidence);
    const { reportHash, ...reportPayload } = report;

    expect(report.verdict).toBe("ISSUE");
    expect(report.score).toBeGreaterThanOrEqual(75);
    expect(report.suggestedCredits).toBeGreaterThan(0);
    expect(report.contractScore).toBe(Math.round(report.score));
    expect(report.reasons.join(" ").toLowerCase()).toContain("vegetation");
    expect(report.evidenceHash).toBe(hashCanonical(evidence));
    expect(reportHash).toBe(hashCanonical(reportPayload));
    expect(report.evidenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(reportHash).toMatch(/^sha256:[a-f0-9]{64}$/);
  });

  it("freezes issuance for conflicting evidence", () => {
    const report = assessEvidence(fixture("mangrove-conflict.json"));

    expect(report.verdict).toBe("FREEZE");
    expect(report.score).toBeLessThan(55);
    expect(report.suggestedCredits).toBe(0);
    expect(report.riskFlags).toContain("major-conflict");
    expect(report.reasons.join(" ")).toContain("duplicate issuance");
  });

  it("uses deterministic canonical hashes inside the agent", () => {
    const evidence = fixture("mangrove-clean.json");
    const reordered = reverseKeys(evidence) as EvidenceBundle;

    const first = assessEvidence(evidence);
    const second = assessEvidence(evidence);
    const reorderedReport = assessEvidence(reordered);

    expect(first.evidenceHash).toBe(second.evidenceHash);
    expect(first.reportHash).toBe(second.reportHash);
    expect(first.evidenceHash).toBe(reorderedReport.evidenceHash);
    expect(first.reportHash).toBe(reorderedReport.reportHash);
  });

  it("freezes a high-quality project when a major conflict appears", () => {
    const evidence = fixture("mangrove-clean.json");
    const report = assessEvidence({
      ...evidence,
      conflicts: [
        {
          severity: "major",
          source: "registry-crosscheck",
          message: "Duplicate issuance found for overlapping project boundary."
        }
      ]
    });

    expect(report.verdict).toBe("FREEZE");
    expect(report.suggestedCredits).toBe(0);
    expect(report.riskFlags).toContain("major-conflict");
    expect(report.reasons.join(" ")).toContain("Duplicate issuance");
  });

  it("routes minor conflicts to review without issuing credits", () => {
    const evidence = fixture("mangrove-clean.json");
    const report = assessEvidence({
      ...evidence,
      conflicts: [
        {
          severity: "minor",
          source: "community-report",
          message: "One unresolved stewardship complaint."
        }
      ]
    });

    expect(report.verdict).toBe("REVIEW");
    expect(report.score).toBeGreaterThanOrEqual(55);
    expect(report.suggestedCredits).toBe(0);
    expect(report.riskFlags).toContain("minor-conflict");
  });

  it("freezes when core registry evidence is missing", () => {
    const evidence = fixture("mangrove-clean.json");
    const missingBaseline = assessEvidence({
      ...evidence,
      registry: {
        ...evidence.registry,
        baselineDocumentHash: ""
      }
    });
    const missingMethodology = assessEvidence({
      ...evidence,
      registry: {
        ...evidence.registry,
        methodologyDocumented: false
      }
    });

    expect(missingBaseline.verdict).toBe("FREEZE");
    expect(missingBaseline.suggestedCredits).toBe(0);
    expect(missingBaseline.riskFlags).toContain("missing-core-evidence");
    expect(missingMethodology.verdict).toBe("FREEZE");
    expect(missingMethodology.riskFlags).toContain("missing-core-evidence");
  });

  it("treats whitespace-only baseline hashes as missing core evidence", () => {
    const evidence = fixture("mangrove-clean.json");
    const report = assessEvidence({
      ...evidence,
      registry: {
        ...evidence.registry,
        baselineDocumentHash: "   "
      }
    });

    expect(report.verdict).toBe("FREEZE");
    expect(report.suggestedCredits).toBe(0);
    expect(report.riskFlags).toContain("missing-core-evidence");
  });

  it("rejects malformed evidence before scoring", () => {
    const evidence = fixture("mangrove-clean.json");

    expect(() =>
      assessEvidence({
        ...evidence,
        requestedCredits: -1
      })
    ).toThrow(/requestedCredits/i);
    expect(() =>
      assessEvidence({
        ...evidence,
        satellite: {
          ...evidence.satellite,
          cloudCoverPercent: 101
        }
      })
    ).toThrow(/cloudCoverPercent/i);
    expect(() =>
      assessEvidence({
        ...evidence,
        conflicts: [
          {
            severity: "critical",
            source: "registry",
            message: "Invalid enum."
          }
        ]
      } as unknown as EvidenceBundle)
    ).toThrow(/severity/i);
  });

  it("caps conflict penalties at the documented forty points", () => {
    const evidence = fixture("mangrove-clean.json");
    const report = assessEvidence({
      ...evidence,
      conflicts: Array.from({ length: 6 }, (_, index) => ({
        severity: "minor",
        source: `community-report-${index + 1}`,
        message: `Minor issue ${index + 1}.`
      }))
    });

    expect(report.breakdown.penalties).toBe(40);
    expect(report.score).toBeGreaterThanOrEqual(50);
    expect(report.verdict).toBe("FREEZE");
  });

  it("hashes canonical JSON independent of object key order", () => {
    const left = { b: 2, a: { d: 4, c: 3 } };
    const right = { a: { c: 3, d: 4 }, b: 2 };

    expect(hashCanonical(left)).toBe(hashCanonical(right));
  });

  it("canonicalizes object keys with locale-independent lexical order", () => {
    expect(hashCanonical({ z: 1, ä: 2, a: 3 })).toBe(
      "sha256:db9f98f8f834a409b5fc0798ba4c3ff4baf60b13f314723742ca596753248d28"
    );
  });
});
