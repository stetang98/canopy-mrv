# CanopyMRV

Agentic carbon-credit MRV cockpit and Casper/Odra registry prototype for the Casper Agentic Buildathon.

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

The Odra contract source is compile-checked and includes source-level owner/agent authorization plus checked credit arithmetic. A deployable Casper/Odra WASM artifact has been built at `contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm`, but this repository does not include Odra host/runtime contract tests yet. It has not been deployed to Casper Testnet from this machine. Deployment still requires:

- funded Casper Testnet account
- final deploy transaction sent with `scripts/casper/deploy-canopy-mrv.sh`

See:

- `contracts/canopy-mrv-registry/README.md`
- `scripts/casper/deploy-canopy-mrv.sh`
- `docs/TESTNET_DEPLOYMENT.md`

## Screenshots

Demo video:

```text
docs/canopy-mrv-demo_v5.mp4
```

Desktop:

![CanopyMRV desktop](docs/canopy-mrv-desktop.png)

Mobile:

![CanopyMRV mobile](docs/canopy-mrv-mobile.png)

## Known Limitations

- Demo evidence is fixture-based, not a live satellite/auditor API.
- Testnet deployment is not claimed until a funded key is used and the transaction hash is recorded.
- Casper/Odra behavior is compile-checked at source level; add Odra host/runtime tests before treating contract behavior as fully tested.
- `pnpm-workspace.yaml` contains temporary Vitest release-age exclusions added by pnpm during urgent security upgrades; remove them after the release-age policy window passes.

## Remaining Submission Blockers

Current status: this repository demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, and built Casper/Odra WASM artifact. It does not yet claim a live Casper Testnet deployment or real transaction hash.

Before final DoraHacks submission:

- deploy to Casper Testnet with a funded key
- record deploy hash, contract/package hash, explorer URL, and at least one `submit_assessment` transaction hash

## Team

- Builder: Ste Tang
- GitHub: https://github.com/stetang98
- X/Twitter: https://x.com/Stetang3438
- Telegram for hackathon verification: @Stetang
