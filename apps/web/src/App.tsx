import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  Binary,
  CircleDollarSign,
  FileSearch,
  GitBranch,
  Leaf,
  Snowflake,
  ShieldCheck
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  assessEvidence,
  CanopyRegistryModel,
  type AssessmentReport,
  type EvidenceBundle,
  type StoredProject
} from "@canopymrv/core";
import cleanEvidence from "../../../fixtures/evidence/mangrove-clean.json";
import conflictEvidence from "../../../fixtures/evidence/mangrove-conflict.json";
import { ChainProof } from "./ChainProof";

type ScenarioId = "clean" | "conflict";

interface Scenario {
  id: ScenarioId;
  label: string;
  evidence: EvidenceBundle;
  // The Testnet call that recorded this scenario's assessment on chain.
  transactionHash: string;
}

interface RegistryProjection {
  project: StoredProject;
  report: AssessmentReport;
  transactions: Array<{
    entryPoint: string;
    args: Record<string, string | number>;
  }>;
}

const scenarios: Scenario[] = [
  {
    id: "clean",
    label: "Clean issuance",
    evidence: cleanEvidence as EvidenceBundle,
    transactionHash:
      "343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082"
  },
  {
    id: "conflict",
    label: "Conflict freeze",
    evidence: conflictEvidence as EvidenceBundle,
    transactionHash:
      "2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a"
  }
];

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("clean");
  const scenario = scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];
  const projection = useMemo(
    () => projectToRegistry(scenario.evidence),
    [scenario.evidence]
  );
  const { report, project, transactions } = projection;
  const verdictTone = report.verdict.toLowerCase();

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brandMark">
            <Leaf size={22} aria-hidden="true" />
          </span>
          <div>
            <h1>CanopyMRV</h1>
            <p>Agentic carbon MRV registry cockpit for Casper</p>
          </div>
        </div>

        <div className="scenarioSwitch" aria-label="Scenario selector">
          {scenarios.map((item) => (
            <button
              className={item.id === scenario.id ? "active" : ""}
              key={item.id}
              onClick={() => setScenarioId(item.id)}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      <section className="statusGrid">
        <article className={`verdictPanel ${verdictTone}`}>
          <div className="panelLabel">
            {report.verdict === "ISSUE" ? (
              <BadgeCheck size={18} />
            ) : (
              <Snowflake size={18} />
            )}
            Agent verdict
          </div>
          <strong>{report.verdict}</strong>
          <p>{report.reasons.at(-1)}</p>
        </article>

        <Metric
          icon={<Activity size={18} />}
          label="MRV score"
          value={`${report.score}/100`}
        />
        <Metric
          icon={<CircleDollarSign size={18} />}
          label="Demo credits"
          value={project.issuedCredits.toLocaleString()}
        />
        <Metric
          icon={<ShieldCheck size={18} />}
          label="Registry state"
          value={project.frozen ? "Frozen" : "Open"}
        />
      </section>

      <section className="workbench">
        <div className="leftColumn">
          <Panel title="Evidence Bundle" icon={<FileSearch size={18} />}>
            <div className="evidenceHeader">
              <div>
                <h2>{scenario.evidence.projectName}</h2>
                <p>{scenario.evidence.region}</p>
              </div>
              <span>{scenario.evidence.methodology}</span>
            </div>
            <EvidenceRows evidence={scenario.evidence} />
          </Panel>

          <Panel title="Agent Reasoning" icon={<Binary size={18} />}>
            <div className="breakdown">
              {Object.entries(report.breakdown).map(([key, value]) => (
                <div key={key}>
                  <span>{key}</span>
                  <strong>{value}</strong>
                </div>
              ))}
            </div>
            <ul className="reasonList">
              {report.reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="rightColumn">
          <Panel title="Casper Proof Payload" icon={<GitBranch size={18} />}>
            <HashBlock label="Evidence hash" value={report.evidenceHash} />
            <HashBlock label="Report hash" value={report.reportHash} />
            <div className="txList">
              {transactions.map((tx) => (
                <div className="txItem" key={tx.entryPoint}>
                  <span>{tx.entryPoint}</span>
                  <code>{JSON.stringify(tx.args, null, 2)}</code>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Casper Testnet Verification" icon={<ShieldCheck size={18} />}>
            <ChainProof
              evidenceHash={report.evidenceHash}
              reportHash={report.reportHash}
              transactionHash={scenario.transactionHash}
            />
          </Panel>

          <Panel title="Risk Flags" icon={<AlertTriangle size={18} />}>
            <div className="flagList">
              {report.riskFlags.length === 0 ? (
                <span className="flag ok">none</span>
              ) : (
                report.riskFlags.map((flag) => (
                  <span className="flag" key={flag}>
                    {flag}
                  </span>
                ))
              )}
            </div>
          </Panel>
        </div>
      </section>
    </main>
  );
}

function projectToRegistry(evidence: EvidenceBundle): RegistryProjection {
  const report = assessEvidence(evidence);
  const registry = new CanopyRegistryModel();

  registry.registerProject({
    projectId: evidence.projectId,
    name: evidence.projectName,
    region: evidence.region,
    methodology: evidence.methodology
  });

  registry.submitAssessment({
    projectId: report.projectId,
    evidenceHash: report.evidenceHash,
    reportHash: report.reportHash,
    score: report.contractScore,
    verdict: report.verdict,
    requestedCredits: report.requestedCredits
  });

  return {
    project: registry.getProject(report.projectId),
    report,
    transactions: [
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
}

function toOdraVerdict(verdict: string): string {
  return `${verdict.slice(0, 1)}${verdict.slice(1).toLowerCase()}`;
}

function Metric({
  icon,
  label,
  value
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <article className="metric">
      <div className="panelLabel">
        {icon}
        {label}
      </div>
      <strong>{value}</strong>
    </article>
  );
}

function Panel({
  children,
  icon,
  title
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  title: string;
}) {
  return (
    <section className="panel">
      <div className="panelTitle">
        {icon}
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function EvidenceRows({ evidence }: { evidence: EvidenceBundle }) {
  const rows = [
    ["NDVI delta", `${evidence.satellite.baselineNdvi} -> ${evidence.satellite.currentNdvi}`],
    ["Canopy cover", `${evidence.satellite.canopyCoverChangePercent}%`],
    ["Cloud cover", `${evidence.satellite.cloudCoverPercent}%`],
    ["Rainfall", `${evidence.climate.rainfallPercentOfNormal}% of normal`],
    ["Auditor", `${evidence.auditor.name} (${evidence.auditor.confidence})`],
    ["Double issuance", evidence.registry.doubleIssuanceCheck],
    ["Community complaints", evidence.community.complaintCount.toString()]
  ];

  return (
    <div className="evidenceRows">
      {rows.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  );
}

function HashBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="hashBlock">
      <span>{label}</span>
      <code>{value}</code>
    </div>
  );
}
