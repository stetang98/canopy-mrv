# CanopyMRV

Agentic carbon-credit MRV cockpit and Casper/Odra registry prototype for the Casper Agentic Buildathon.

Live demo: https://canopy-mrv.vercel.app · Demo video: https://youtu.be/x371ZInTrww

CanopyMRV ingests a carbon project evidence bundle, validates the evidence shape, computes deterministic SHA-256 evidence and report hashes, scores the MRV risk, recommends `ISSUE`, `REVIEW`, or `FREEZE`, and prepares logical Casper registry payload previews for `register_project` and `submit_assessment`.

## Why This Direction

Most competing BUIDLs in the Casper Agentic Buildathon cluster around generic RWA dashboards, DeFi/yield agents, x402 payment rails, and KYC/compliance. CanopyMRV takes a narrower impact-finance wedge: carbon-credit measurement, reporting, and verification. The demo is deliberately focused on one clean mangrove issuance case and one conflict/freeze case so judges can verify the full flow quickly.

## What Works Now

- MRV agent scoring, evidence validation, and deterministic report hashing.
- Two demo evidence bundles:
  - `fixtures/evidence/mangrove-clean.json`
  - `fixtures/evidence/mangrove-conflict.json`
- Tested TypeScript registry model for the web/CLI demo flow.
- Compile-checked Casper/Odra contract source with owner/agent write authorization.
- Live Casper Testnet deployment with example `register_project` and `submit_assessment` transactions.
- Web cockpit with scenario switching, evidence rows, risk flags, hashes, and logical Casper payload previews.
- CLI demo that emits JSON for both the agent report and logical Casper payload previews.

## Project Structure

```text
apps/web/                         React/Vite MRV cockpit
contracts/canopy-mrv-registry/    Casper/Odra registry contract source
fixtures/evidence/                Clean and conflict demo evidence bundles
packages/core/                    MRV agent, canonical hashing, registry model, CLI
docs/                             Screenshots, final demo video, submission draft
```

## Setup

Use pnpm and Node 24+.

```bash
pnpm install
```

The contract directory has its own pinned nightly Rust toolchain:

```bash
cd contracts/canopy-mrv-registry
rustup component add rustfmt clippy
rustup target add wasm32-unknown-unknown
```

## Run The Demo

```bash
pnpm dev
```

Open:

```text
Open the Local URL printed by Vite, usually http://127.0.0.1:5173/.
If that port is busy, Vite will print another local port.
```

## CLI Demo

```bash
pnpm demo:agent
pnpm demo:conflict
```

The output includes:

- project registry state
- MRV report
- stored assessment projection
- logical `register_project` payload preview
- logical `submit_assessment` payload preview with both `report_score` and integer `contract_score_u8`

## Verification

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm contract:check
pnpm contract:build
pnpm audit --audit-level high
pnpm audit --prod --audit-level high
```

Current verified status:

- 20 Vitest tests pass.
- TypeScript typecheck passes for core and web.
- Web production build passes with Vite 6.4.3.
- `pnpm contract:check` passes `cargo fmt --check`, `cargo clippy -- -D warnings`, host `cargo check`, and `wasm32-unknown-unknown` `cargo check`.
- `pnpm contract:build` produces `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm`.
- High-severity dependency audit is clean for all dependencies and production dependencies.
- Local dev-server smoke check returns the Vite app, and the production bundle contains the clean/conflict scenario labels plus `report_score` / `contract_score_u8` payload fields.

## Casper Contract Status

The Odra contract source is compile-checked and includes source-level owner/agent authorization plus checked credit arithmetic. A Casper/Odra WASM artifact has been built at `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm` and deployed to Casper Testnet.

Testnet proof:

- Deploy transaction: `b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b`
- Deploy explorer: `https://testnet.cspr.live/transaction/b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b`
- Deploy block height: `8425116`
- Package named key: `canopy_mrv_registry_package_hash`
- Package hash: `hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0`
- Contract hash: `contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b`
- WASM hash: `contract-wasm-b94b39dbdfceffe0543d563a3d09f73a86d3fb2e3bfa907fbe41e8765c5f7001`
- Deployment account: `0150c8174c9c14318b0a156a97b1d0f5fac3eaa175f599ebf6865364dfbfb15384`
- Example `register_project` transaction: `b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72`
- Example clean `submit_assessment` transaction: `343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082`
- Example clean `submit_assessment` explorer: `https://testnet.cspr.live/transaction/343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082`
- Example conflict `submit_assessment` transaction: `2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a`
- Example conflict `submit_assessment` explorer: `https://testnet.cspr.live/transaction/2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a`

This repository does not include Odra host/runtime contract tests yet. The web app still presents logical Casper payload previews rather than signing contract calls from the browser.

The cockpit does, however, read the result back. Its `Casper Testnet Verification` panel queries a public Casper Testnet node for the transaction that recorded the selected scenario, decodes the strings the call wrote into global state, and checks them against the evidence and report hashes computed in the browser. That read path needs no wallet, no key, and no gas, so anyone can reproduce it. Writes stay restricted to the contract's authorized agent.

See:

- `contracts/canopy-mrv-registry/README.md`
- `scripts/casper/deploy-canopy-mrv.sh`
- `docs/TESTNET_DEPLOYMENT.md`

## Screenshots

Demo video: https://youtu.be/x371ZInTrww

Also included in this repository at `docs/canopy-mrv-demo_v5.mp4`.

Desktop:

![CanopyMRV desktop](docs/canopy-mrv-desktop.png)

Mobile:

![CanopyMRV mobile](docs/canopy-mrv-mobile.png)

## Known Limitations

- Demo evidence is fixture-based, not a live satellite/auditor API.
- Casper/Odra behavior is compile-checked at source level; add Odra host/runtime tests before treating contract behavior as fully tested.
- The conflict `FREEZE` assessment records zero newly issued credits for that later assessment and freezes future issuance; it does not implement revocation or burning of previously issued credits.
- The web app reads recorded assessments back from Casper Testnet and verifies their hashes, but it does not sign new contract calls from the browser; writes are made by the authorized agent out of band.
- `pnpm-workspace.yaml` contains temporary Vitest release-age exclusions added by pnpm during urgent security upgrades; remove them after the release-age policy window passes.

## Remaining Submission Items

Current status: this repository demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, built Casper/Odra WASM artifact, live Casper Testnet deployment, one successful on-chain `register_project` example, one successful on-chain clean `ISSUE` assessment, and one successful on-chain conflict `FREEZE` assessment.

Submitted to the Final Round with a hosted cockpit at https://canopy-mrv.vercel.app and a public
demo video at https://youtu.be/x371ZInTrww.

## Launch Plan

CanopyMRV is intended to continue past the Buildathon. The current build is a working Casper Testnet deployment running on fixture-backed evidence. The steps below are what turn it into something a registry, underwriter, or credit buyer can run against real data, ordered by what has to be true before the next step is worth doing.

Phase 1 — make the current build inspectable (done):

- hosted cockpit at https://canopy-mrv.vercel.app, openable without a local checkout
- demo video hosted publicly at https://youtu.be/x371ZInTrww instead of served as a repository file

Phase 2 — make contract behavior trustworthy:

- read recorded assessments back from Testnet in the cockpit and verify their hashes (done)
- add Odra host/runtime tests so registry behavior is verified at runtime, not only compile-checked
- submit assessments directly from the UI via browser wallet signing (CSPR.click) or a backend relayer, replacing the current logical payload previews

Phase 3 — replace fixtures with real evidence:

- integrate live satellite and auditor data adapters in place of the bundled fixtures
- retrieve paid evidence through x402 settlement and expose the agent as an MCP server

Phase 4 — production:

- external review of the registry contract before any value is at stake
- Casper Mainnet deployment alongside a pilot project with a real credit issuer

Project channels:

- Code: https://github.com/stetang98/canopy-mrv
- Builder: https://x.com/Stetang3438

## Team

- Builder: Ste Tang
- GitHub: https://github.com/stetang98
- X/Twitter: https://x.com/Stetang3438
