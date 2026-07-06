import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEvidenceBundle } from "./evidence-schema.js";
import { assessEvidence } from "./mrv-agent.js";
import { CanopyRegistryModel } from "./registry-model.js";
import type { EvidenceBundle } from "./types.js";

const evidencePath = process.argv.slice(2).find((arg) => arg !== "--");

if (!evidencePath) {
  console.error("Usage: pnpm --filter @canopymrv/core demo -- <evidence-json-path>");
  process.exit(1);
}

const evidence = readEvidence(evidencePath);
const report = assessEvidence(evidence);
const registry = new CanopyRegistryModel();

registry.registerProject({
  projectId: evidence.projectId,
  name: evidence.projectName,
  region: evidence.region,
  methodology: evidence.methodology
});

const storedAssessment = registry.submitAssessment({
  projectId: report.projectId,
  evidenceHash: report.evidenceHash,
  reportHash: report.reportHash,
  score: report.contractScore,
  verdict: report.verdict,
  requestedCredits: report.requestedCredits
});

const output = {
  project: registry.getProject(report.projectId),
  report,
  storedAssessment,
  logicalCasperPayloads: [
    {
      entryPoint: "register_project",
      args: {
        project_id: evidence.projectId,
        name: evidence.projectName,
        region: evidence.region,
        methodology: evidence.methodology
      }
    },
    {
      entryPoint: "submit_assessment",
      args: {
        project_id: report.projectId,
        evidence_hash: report.evidenceHash,
        report_hash: report.reportHash,
        report_score: report.score,
        contract_score_u8: report.contractScore,
        odra_verdict: toOdraVerdict(report.verdict),
        verdict: report.verdict,
        requested_credits: report.requestedCredits
      }
    }
  ]
};

console.log(JSON.stringify(output, null, 2));

function readEvidence(path: string): EvidenceBundle {
  const filePath = resolve(process.cwd(), path);
  return parseEvidenceBundle(JSON.parse(readFileSync(filePath, "utf8")));
}

function toOdraVerdict(verdict: string): string {
  return `${verdict.slice(0, 1)}${verdict.slice(1).toLowerCase()}`;
}
