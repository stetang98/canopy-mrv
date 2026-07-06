# Casper Testnet Deployment

Current status: not deployed.

CanopyMRV currently demonstrates a local, fixture-backed MRV agent and compile-checked Casper/Odra registry source. Do not claim a live Casper Testnet deployment until the fields below are filled with real on-chain proof.

## Missing Tooling

This machine currently does not have:

```text
cargo-odra
casper-client
```

Install them before deployment:

```bash
cargo install cargo-odra
cargo install casper-client
```

Then build the Casper WASM:

```bash
cd contracts/canopy-mrv-registry
cargo odra build -b casper
```

## Required Inputs

Deployment requires a funded Casper Testnet key. Do not paste or commit private keys.

```bash
export SECRET_KEY=/absolute/path/to/funded-testnet-secret-key.pem
export WASM_PATH=/absolute/path/to/generated/canopy_mrv_registry.wasm
./scripts/casper/deploy-canopy-mrv.sh
```

## Proof To Record

Fill this only after a real deployment:

```text
Deploy hash: TODO
Contract/package hash: TODO
Explorer URL: TODO
Example register_project transaction: TODO
Example submit_assessment transaction: TODO
```

After these are filled, update:

- `README.md`
- `docs/SUBMISSION_DRAFT.md`
- `docs/VIDEO_UPLOAD_NOTES.md`
