# DoraHacks Submission Draft

Use this as copy-paste source for the Casper Agentic Buildathon submission. Replace only the hosted demo URL if a hosted web app is added.

## Project Name

CanopyMRV

## Short Description

Agentic carbon-credit MRV cockpit for Casper: the agent validates and scores project evidence, hashes the evidence/report, recommends ISSUE or FREEZE, and prepares logical Casper registry payload previews.

## Long Description

CanopyMRV is an agentic MRV prototype for carbon-credit issuance and risk control on Casper. The app validates a carbon project evidence bundle, evaluates satellite-style vegetation signals, climate consistency, auditor confidence, registry completeness, evidence freshness, and conflict flags, then emits a deterministic MRV report.

The web cockpit shows two judge-ready scenarios: a clean mangrove restoration bundle that produces an ISSUE verdict, and a conflicting bundle that produces a FREEZE verdict. Each run displays the evidence hash, report hash, risk flags, registry projection, and logical Casper payload preview for `register_project` and `submit_assessment`.

The repository includes compile-checked Casper/Odra registry contract source with source-level owner/authorized-agent write controls, score validation, freeze behavior, latest-assessment storage, and checked credit arithmetic. A local Casper/Odra WASM artifact has been built at `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm` and deployed to Casper Testnet. The deployment account executed one successful `register_project` call, one successful clean `ISSUE` assessment call, and one successful conflict `FREEZE` assessment call for the demo project.

The conflict `FREEZE` transaction is a later assessment on the same demo project after conflict evidence; the clean `ISSUE` transaction remains historical on-chain proof of the issuance path. The conflict assessment records zero newly issued credits for that assessment and freezes future issuance; it does not implement credit revocation or token burn for earlier issuance.

Current status: this submission demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, built Casper/Odra WASM artifact, live Casper Testnet deployment, a successful on-chain `register_project` example, a successful on-chain clean `ISSUE` assessment, and a successful on-chain conflict `FREEZE` assessment. It does not yet claim Odra host/runtime test coverage or browser-signed Casper transactions from the web UI.

## Track Fit

CanopyMRV fits the Agentic AI + RWA/impact finance direction:

- agentic evidence assessment
- real-world carbon-credit MRV workflow
- Casper registry contract source
- practical cockpit for underwriters, buyers, and project reviewers
- transparent hashes and verdict reasoning

## Built With

- TypeScript
- React
- Vite
- Vitest
- @noble/hashes SHA-256
- Rust
- Odra / Casper contract source and WASM artifact

## Repository

Public repo:

```text
https://github.com/stetang98/canopy-mrv
```

## Demo URL

Local demo now:

```text
Open the Local URL printed by Vite, usually http://127.0.0.1:5173/.
If that port is busy, Vite will print another local port.
```

Hosted web demo is not available yet. Use the public demo video and local run instructions below.

## Demo Video

Public video URL:

```text
https://github.com/stetang98/canopy-mrv/blob/main/docs/canopy-mrv-demo_v5.mp4
```

If YouTube/Loom/Google Drive is available before final submission, replace the GitHub video file URL with that hosted video URL after verifying it opens in a private browser.

Recorded video flow:

1. Open CanopyMRV cockpit.
2. Show clean scenario -> ISSUE.
3. Point to score, credits, evidence hash, report hash.
4. Show `register_project` and `submit_assessment` logical payload previews.
5. Switch to conflict scenario -> FREEZE.
6. Point to risk flags and zero credits.
7. Mention Casper/Odra contract source is compile-checked, the WASM artifact is built, the registry is deployed to Casper Testnet, and the demo project registration plus clean/freeze assessments were submitted on-chain.

## How To Run

```bash
pnpm install
pnpm test
pnpm typecheck
pnpm build
pnpm contract:check
pnpm contract:build
pnpm dev
```

Open:

```text
Open the Local URL printed by Vite, usually http://127.0.0.1:5173/.
If that port is busy, Vite will print another local port.
```

## Verification Evidence

- 20 tests passing.
- Core/web typecheck passing.
- Web production build passing.
- High-severity npm audit clean.
- Casper/Odra contract source passes host and WASM target compile checks through `pnpm contract:check`.
- Casper/Odra deployment WASM built locally at `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm` with SHA-256 `4890c3845baf20ab9f16be6e7d3de4083ea6d137a6e88b3d0aadfc3668da4511`.
- Casper Testnet deployment transaction: `b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b`.
- Deployed package hash: `hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0`.
- Deployed contract hash: `contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b`.
- Example `register_project` transaction: `b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72`.
- Example clean `submit_assessment` transaction: `343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082`.
- Example conflict `submit_assessment` transaction: `2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a`.
- Local dev-server smoke check returned the Vite app, and the production bundle contains the clean/conflict scenario labels plus `report_score` / `contract_score_u8` payload fields.

## Future Work

- Add Odra host/runtime tests for contract permission, freeze, and checked-arithmetic behavior.
- Connect real satellite/auditor data providers.
- Add x402/MCP paid evidence retrieval step.
- Add browser wallet signing or a backend relayer if the web cockpit should submit Casper transactions directly.

## Casper Testnet Proof Fields

```text
Deploy transaction hash: b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b
Deploy explorer URL: https://testnet.cspr.live/transaction/b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b
Package hash: hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0
Contract hash: contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b
Deployment account: 0150c8174c9c14318b0a156a97b1d0f5fac3eaa175f599ebf6865364dfbfb15384
Example register_project transaction: b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72
Example register_project explorer URL: https://testnet.cspr.live/transaction/b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72
Example clean submit_assessment transaction: 343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082
Example clean submit_assessment explorer URL: https://testnet.cspr.live/transaction/343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082
Example clean submit_assessment payload: project KM-MANGROVE-042, score 91, verdict 0 (Issue), requested credits 1280
Example conflict submit_assessment transaction: 2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a
Example conflict submit_assessment explorer URL: https://testnet.cspr.live/transaction/2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a
Example conflict submit_assessment payload: project KM-MANGROVE-042, score 0, verdict 2 (Freeze), requested credits 1280
```
