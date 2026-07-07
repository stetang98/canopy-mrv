# DoraHacks Submission Draft

Use this as copy-paste source for the Casper Agentic Buildathon submission. Replace only the hosted demo URL and Casper Testnet proof fields after deployment.

## Project Name

CanopyMRV

## Short Description

Agentic carbon-credit MRV cockpit for Casper: the agent validates and scores project evidence, hashes the evidence/report, recommends ISSUE or FREEZE, and prepares logical Casper registry payload previews.

## Long Description

CanopyMRV is an agentic MRV prototype for carbon-credit issuance and risk control on Casper. The app validates a carbon project evidence bundle, evaluates satellite-style vegetation signals, climate consistency, auditor confidence, registry completeness, evidence freshness, and conflict flags, then emits a deterministic MRV report.

The web cockpit shows two judge-ready scenarios: a clean mangrove restoration bundle that produces an ISSUE verdict, and a conflicting bundle that produces a FREEZE verdict. Each run displays the evidence hash, report hash, risk flags, registry projection, and logical Casper payload preview for `register_project` and `submit_assessment`.

The repository includes compile-checked Casper/Odra registry contract source with source-level owner/authorized-agent write controls, score validation, freeze behavior, latest-assessment storage, and checked credit arithmetic. A local Casper/Odra WASM artifact has been built at `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm`. Live Testnet deployment and runtime-tested contract behavior are intentionally not claimed until a funded Casper Testnet account, a recorded transaction hash, and Odra host/runtime tests are available.

Current status: this submission demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, and built Casper/Odra WASM artifact. It does not yet claim a live Casper Testnet deployment or real transaction hash.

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

TODO: add hosted URL after deployment.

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
7. Mention Casper/Odra contract source is compile-checked and a WASM artifact has been built; final Testnet proof still requires funded key and recorded transaction hash.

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
- Local dev-server smoke check returned the Vite app, and the production bundle contains the clean/conflict scenario labels plus `report_score` / `contract_score_u8` payload fields.

## Future Work

- Deploy contract to Casper Testnet with funded key.
- Add Odra host/runtime tests for contract permission, freeze, and checked-arithmetic behavior.
- Connect real satellite/auditor data providers.
- Add x402/MCP paid evidence retrieval step.
- Store Testnet deploy hashes and report hashes in final submission.

## Casper Testnet Proof Fields

Do not fill these until deployment is actually complete:

```text
Deploy hash: TODO
Contract/package hash: TODO
Explorer URL: TODO
Example submit_assessment transaction: TODO
```
