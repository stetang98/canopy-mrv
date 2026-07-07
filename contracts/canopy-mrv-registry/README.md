# CanopyMRV Casper Contract

This directory contains the Casper/Odra registry contract that mirrors the tested TypeScript contract model in `packages/core/src/registry-model.ts`.

## Entry Points

- `init()`
- `set_authorized_agent(agent)`
- `register_project(project_id, name, region, methodology)`
- `submit_assessment(project_id, evidence_hash, report_hash, score, verdict, requested_credits)`
- `get_project(project_id)`
- `get_latest_assessment(project_id)`
- `get_owner()`
- `get_authorized_agent()`

`init()` sets the deployer as both contract owner and first authorized agent. `register_project` and `submit_assessment` require the caller to be either the owner or the authorized agent.

## Verified Check Path

This contract is pinned to Odra `2.8.2` and uses the local `rust-toolchain.toml` nightly toolchain because the current Odra macro crate uses nightly Rust features.

Compile-check the host and WASM targets:

```bash
cargo check
rustup target add wasm32-unknown-unknown
cargo fmt --check
cargo clippy -- -D warnings
cargo check --target wasm32-unknown-unknown
```

## Casper WASM Build Path

Install the Odra CLI plus WASM post-processing tools, then build for Casper:

```bash
cargo install cargo-odra
brew install binaryen wabt
cargo odra build
```

The generated WASM is written to `wasm/CanopyMrvRegistry.wasm` and can then be deployed to Casper Testnet with `casper-client` through `scripts/casper/deploy-canopy-mrv.sh`.

## Current Status

The Rust contract compile-checks for host and `wasm32-unknown-unknown`, including source-level owner/agent write authorization and checked credit arithmetic. A deployable WASM artifact has been built at `wasm/CanopyMrvRegistry.wasm` and deployed to Casper Testnet.

Testnet proof:

```text
Deploy transaction: b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b
Package hash: hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0
Contract hash: contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b
Example register_project transaction: b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72
Example clean submit_assessment transaction: 343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082
Example conflict submit_assessment transaction: 2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a
```

This repository does not include Odra host/runtime tests yet, so do not describe the contract behavior as runtime-tested. The TypeScript Vitest suite covers the off-chain MRV agent, evidence validation, and demo registry flow used by the web app. The deployed ABI exposes `submit_assessment.verdict` as `U8`; the clean demo submitted `Issue` as `0`, and the conflict demo submitted `Freeze` as `2`.
