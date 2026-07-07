# Casper Testnet Deployment

Current status: WASM built locally and Testnet RPC is reachable; waiting for the generated Casper Testnet account to be funded before sending the transaction.

CanopyMRV currently demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, and a local Casper/Odra WASM artifact. Do not claim a live Casper Testnet deployment until the fields below are filled with real on-chain proof.

## Local Tooling Status

Installed on this machine:

```text
cargo-odra 0.1.7
casper-client 5.0.1
binaryen wasm-opt 130
wabt wasm-strip 1.0.41
```

Build the Casper/Odra WASM:

```bash
pnpm contract:build
```

Current artifact:

```text
contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm
SHA-256: 4890c3845baf20ab9f16be6e7d3de4083ea6d137a6e88b3d0aadfc3668da4511
```

Default reachable Testnet RPC:

```text
https://node.testnet.casper.network
```

## Required Inputs

Deployment requires a funded Casper Testnet key. Do not paste or commit private keys.

```bash
export SECRET_KEY=/absolute/path/to/funded-testnet-secret-key.pem
export WASM_PATH=contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm
./scripts/casper/deploy-canopy-mrv.sh
```

Local generated Testnet account for this project:

```text
Secret key path: .secrets/casper-testnet/secret_key.pem
Public key hex: 0150c8174c9c14318b0a156a97b1d0f5fac3eaa175f599ebf6865364dfbfb15384
Account hash: account-hash-95d3b98c0d31121a45e7619a7d354b5f6054ec100116fc9a3ef1ab041ed4e138
```

Fund it through the Casper Testnet faucet:

```text
https://testnet.cspr.live/tools/faucet
```

Check the funded account:

```bash
ACCOUNT_IDENTIFIER=.secrets/casper-testnet/public_key_hex \
  ./scripts/casper/check-testnet-account.sh
```

If the RPC provider requires an API key, run the local proxy first and point `casper-client` at it:

```bash
RPC_UPSTREAM=https://node.testnet.cspr.cloud/rpc \
CSPR_CLOUD_TOKEN=<token> \
node scripts/casper/auth-rpc-proxy.mjs
```

Then, in another terminal:

```bash
NODE_ADDRESS=http://127.0.0.1:7777 \
SECRET_KEY=.secrets/casper-testnet/secret_key.pem \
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
