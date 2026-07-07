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

The Rust contract compile-checks for host and `wasm32-unknown-unknown`, including source-level owner/agent write authorization and checked credit arithmetic. A deployable WASM artifact has been built at `wasm/CanopyMrvRegistry.wasm`. This repository does not include Odra host/runtime tests yet, so do not describe the contract behavior as runtime-tested. The TypeScript Vitest suite covers the off-chain MRV agent, evidence validation, and demo registry flow used by the web app. Live Casper Testnet deployment still requires a funded testnet account and recorded transaction proof.
