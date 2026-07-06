import { describe, expect, it } from "vitest";
import { CanopyRegistryModel, type AssessmentInput } from "../registry-model.js";

const project = {
  projectId: "KM-MANGROVE-042",
  name: "Kampot Mangrove Restoration",
  region: "Kampot, Cambodia",
  methodology: "VM0033 tidal wetland restoration"
};

const issueAssessment: AssessmentInput = {
  projectId: "KM-MANGROVE-042",
  evidenceHash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  reportHash: "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  score: 88,
  verdict: "ISSUE",
  requestedCredits: 1280
};

describe("Canopy registry model", () => {
  it("records an ISSUE assessment and demo credit amount", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    registry.submitAssessment(issueAssessment);

    const storedProject = registry.getProject("KM-MANGROVE-042");
    const latest = registry.getLatestAssessment("KM-MANGROVE-042");
    expect(storedProject).toMatchObject({
      ...project,
      latestEvidenceHash: issueAssessment.evidenceHash,
      latestReportHash: issueAssessment.reportHash,
      latestScore: 88,
      latestVerdict: "ISSUE",
      issuedCredits: 1280,
      frozen: false,
      assessmentCount: 1
    });
    expect(latest).toMatchObject({
      ...issueAssessment,
      issuedCredits: 1280,
      frozen: false
    });
  });

  it("freezes the project and rejects later ISSUE attempts", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    registry.submitAssessment({
      projectId: "KM-MANGROVE-042",
      evidenceHash: "sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      reportHash: "sha256:dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
      score: 32,
      verdict: "FREEZE",
      requestedCredits: 1280
    });

    expect(registry.getProject("KM-MANGROVE-042").frozen).toBe(true);
    expect(() =>
      registry.submitAssessment({
        projectId: "KM-MANGROVE-042",
        evidenceHash: "sha256:eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        reportHash: "sha256:ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
        score: 90,
        verdict: "ISSUE",
        requestedCredits: 1280
      })
    ).toThrow(/frozen/i);
  });

  it("records REVIEW assessments without issuing credits", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    registry.submitAssessment({
      ...issueAssessment,
      score: 69,
      verdict: "REVIEW",
      requestedCredits: 1280
    });

    const storedProject = registry.getProject("KM-MANGROVE-042");
    const latest = registry.getLatestAssessment("KM-MANGROVE-042");
    expect(storedProject.issuedCredits).toBe(0);
    expect(storedProject.latestVerdict).toBe("REVIEW");
    expect(latest.issuedCredits).toBe(0);
  });

  it("rejects ISSUE assessments below threshold", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        score: 74,
        verdict: "ISSUE"
      })
    ).toThrow(/threshold/i);
  });

  it("rejects empty project ids and unknown projects", () => {
    const registry = new CanopyRegistryModel();

    expect(() => registry.registerProject({ ...project, projectId: "" })).toThrow(
      /project id/i
    );
    expect(() => registry.submitAssessment(issueAssessment)).toThrow(/not found/i);
  });

  it("rejects invalid scores", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        score: 101,
        verdict: "ISSUE"
      })
    ).toThrow(/score/i);
    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        score: -1,
        verdict: "FREEZE"
      })
    ).toThrow(/score/i);
    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        score: 91.4,
        verdict: "ISSUE"
      })
    ).toThrow(/score/i);
  });

  it("rejects invalid verdicts at runtime", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        verdict: "APPROVE" as AssessmentInput["verdict"]
      })
    ).toThrow(/verdict/i);
  });

  it("rejects negative requested credits", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        requestedCredits: -1
      })
    ).toThrow(/credits/i);
  });

  it("rejects unsafe credits and checked-add overflows", () => {
    const registry = new CanopyRegistryModel();
    registry.registerProject(project);

    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        requestedCredits: Number.MAX_SAFE_INTEGER + 1
      })
    ).toThrow(/credits/i);

    registry.submitAssessment({
      ...issueAssessment,
      requestedCredits: Number.MAX_SAFE_INTEGER
    });
    expect(() =>
      registry.submitAssessment({
        ...issueAssessment,
        reportHash: "sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
        requestedCredits: 1
      })
    ).toThrow(/overflow/i);
  });
});
