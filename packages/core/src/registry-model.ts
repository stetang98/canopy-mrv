import type { Verdict } from "./types.js";

export interface ProjectInput {
  projectId: string;
  name: string;
  region: string;
  methodology: string;
}

export interface AssessmentInput {
  projectId: string;
  evidenceHash: string;
  reportHash: string;
  score: number;
  verdict: Verdict;
  requestedCredits: number;
}

export interface StoredAssessment extends AssessmentInput {
  issuedCredits: number;
  frozen: boolean;
}

export interface StoredProject extends ProjectInput {
  latestEvidenceHash: string | null;
  latestReportHash: string | null;
  latestScore: number | null;
  latestVerdict: Verdict | null;
  issuedCredits: number;
  frozen: boolean;
  assessmentCount: number;
}

interface RegistryRecord {
  project: StoredProject;
  assessments: StoredAssessment[];
}

export class CanopyRegistryModel {
  private readonly records = new Map<string, RegistryRecord>();

  registerProject(input: ProjectInput): StoredProject {
    assertNonEmpty(input.projectId, "project id");
    assertNonEmpty(input.name, "project name");
    assertNonEmpty(input.region, "region");
    assertNonEmpty(input.methodology, "methodology");

    if (this.records.has(input.projectId)) {
      throw new Error(`Project ${input.projectId} is already registered`);
    }

    const project: StoredProject = {
      ...input,
      latestEvidenceHash: null,
      latestReportHash: null,
      latestScore: null,
      latestVerdict: null,
      issuedCredits: 0,
      frozen: false,
      assessmentCount: 0
    };

    this.records.set(input.projectId, {
      project,
      assessments: []
    });

    return clone(project);
  }

  submitAssessment(input: AssessmentInput): StoredAssessment {
    assertNonEmpty(input.projectId, "project id");
    assertNonEmpty(input.evidenceHash, "evidence hash");
    assertNonEmpty(input.reportHash, "report hash");
    assertScore(input.score);
    assertVerdict(input.verdict);
    assertCredits(input.requestedCredits);

    const record = this.records.get(input.projectId);

    if (!record) {
      throw new Error(`Project ${input.projectId} not found`);
    }

    if (record.project.frozen && input.verdict === "ISSUE") {
      throw new Error(`Project ${input.projectId} is frozen and cannot issue credits`);
    }

    if (input.verdict === "ISSUE" && input.score < 75) {
      throw new Error("ISSUE assessments must meet the 75 point threshold");
    }

    const issuedCredits = input.verdict === "ISSUE" ? input.requestedCredits : 0;
    const frozen = input.verdict === "FREEZE" || record.project.frozen;
    const storedAssessment: StoredAssessment = {
      ...input,
      issuedCredits,
      frozen
    };

    record.assessments.push(storedAssessment);
    record.project.latestEvidenceHash = input.evidenceHash;
    record.project.latestReportHash = input.reportHash;
    record.project.latestScore = input.score;
    record.project.latestVerdict = input.verdict;
    record.project.issuedCredits = checkedAdd(
      record.project.issuedCredits,
      issuedCredits,
      "issued credits"
    );
    record.project.frozen = frozen;
    record.project.assessmentCount = checkedAdd(
      record.project.assessmentCount,
      1,
      "assessment count"
    );

    return clone(storedAssessment);
  }

  getProject(projectId: string): StoredProject {
    const record = this.records.get(projectId);

    if (!record) {
      throw new Error(`Project ${projectId} not found`);
    }

    return clone(record.project);
  }

  getLatestAssessment(projectId: string): StoredAssessment {
    const record = this.records.get(projectId);

    if (!record) {
      throw new Error(`Project ${projectId} not found`);
    }

    const latest = record.assessments.at(-1);

    if (!latest) {
      throw new Error(`Project ${projectId} has no assessments`);
    }

    return clone(latest);
  }
}

function assertNonEmpty(value: string, label: string): void {
  if (value.trim().length === 0) {
    throw new Error(`${label} must be non-empty`);
  }
}

function assertScore(score: number): void {
  if (!Number.isInteger(score) || score < 0 || score > 100) {
    throw new Error("score must be an integer between 0 and 100");
  }
}

function assertCredits(credits: number): void {
  if (!Number.isSafeInteger(credits) || credits < 0) {
    throw new Error("requested credits must be a non-negative safe integer");
  }
}

function assertVerdict(verdict: Verdict): void {
  if (verdict !== "ISSUE" && verdict !== "REVIEW" && verdict !== "FREEZE") {
    throw new Error("verdict must be ISSUE, REVIEW, or FREEZE");
  }
}

function checkedAdd(left: number, right: number, label: string): number {
  const result = left + right;

  if (!Number.isSafeInteger(result)) {
    throw new Error(`${label} overflow`);
  }

  return result;
}

function clone<T>(value: T): T {
  return structuredClone(value);
}
