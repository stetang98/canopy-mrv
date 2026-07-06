export type Verdict = "ISSUE" | "REVIEW" | "FREEZE";

export type ConflictSeverity = "minor" | "major";

export interface ReportingPeriod {
  start: string;
  end: string;
}

export interface EvidenceConflict {
  severity: ConflictSeverity;
  source: string;
  message: string;
}

export interface EvidenceBundle {
  projectId: string;
  projectName: string;
  region: string;
  methodology: string;
  reportingPeriod: ReportingPeriod;
  submittedAt: string;
  requestedCredits: number;
  satellite: {
    provider: string;
    baselineNdvi: number;
    currentNdvi: number;
    canopyCoverChangePercent: number;
    cloudCoverPercent: number;
    sampleCount: number;
  };
  climate: {
    rainfallPercentOfNormal: number;
    stormAnomalyFlag: boolean;
    droughtAlert: boolean;
  };
  auditor: {
    name: string;
    confidence: number;
    siteVisitDate: string;
    issuesFound: number;
  };
  registry: {
    baselineDocumentHash: string;
    landTitleVerified: boolean;
    methodologyDocumented: boolean;
    doubleIssuanceCheck: "clear" | "possible_duplicate";
  };
  community: {
    stewardshipAgreement: boolean;
    complaintCount: number;
  };
  conflicts: EvidenceConflict[];
}

export interface ScoreBreakdown {
  vegetation: number;
  rainfall: number;
  auditor: number;
  registry: number;
  freshness: number;
  penalties: number;
}

export interface AssessmentReport {
  projectId: string;
  projectName: string;
  region: string;
  methodology: string;
  reportingPeriod: ReportingPeriod;
  assessedAt: string;
  evidenceHash: string;
  score: number;
  contractScore: number;
  verdict: Verdict;
  suggestedCredits: number;
  requestedCredits: number;
  riskFlags: string[];
  reasons: string[];
  breakdown: ScoreBreakdown;
  reportHash: string;
}
