# Casper Testnet Deployment

Current status: deployed to Casper Testnet and verified through `casper-client get-transaction` plus account named keys.

CanopyMRV currently demonstrates a local, fixture-backed MRV agent, compile-checked Casper/Odra registry source, a local Casper/Odra WASM artifact, a live Casper Testnet deployment, one successful `register_project` transaction, one successful clean `ISSUE` assessment transaction, and one successful conflict `FREEZE` assessment transaction.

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

## Reproduce Deployment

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

This account was funded on Testnet through CSPR.live before deployment.

Funding transfer:

```text
Transfer hash: 0a34cd710e182c42244d019bb22479fa3fb364f933f4ae9b0cec0180b25ff48f
Transfer amount: 1000 CSPR
Explorer URL: https://testnet.cspr.live/transaction/0a34cd710e182c42244d019bb22479fa3fb364f933f4ae9b0cec0180b25ff48f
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

## Deployment Proof

Real Casper Testnet proof:

```text
Deploy transaction hash: b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b
Deploy explorer URL: https://testnet.cspr.live/transaction/b7894174d8ecbfcfaf9c6489ef585350682327e1743d81cc8d5f2c3e7f73209b
Deploy block height: 8425116
Deploy block hash: c2dd99873e8cc6c673a86a844a53aa4c2c79f5b9a0ab5ee184a1de55597107d5
Deployment account public key: 0150c8174c9c14318b0a156a97b1d0f5fac3eaa175f599ebf6865364dfbfb15384
Deployment account hash: account-hash-95d3b98c0d31121a45e7619a7d354b5f6054ec100116fc9a3ef1ab041ed4e138
Package named key: canopy_mrv_registry_package_hash
Package hash: hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0
Contract package hash: contract-package-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0
Contract hash: contract-a33100431b65248f7a870cbce288f07e62c82b20e06abd6f5443adf87ce9c16b
Contract WASM hash: contract-wasm-b94b39dbdfceffe0543d563a3d09f73a86d3fb2e3bfa907fbe41e8765c5f7001
WASM artifact SHA-256: 4890c3845baf20ab9f16be6e7d3de4083ea6d137a6e88b3d0aadfc3668da4511
```

Verified account named keys after deployment:

```text
canopy_mrv_registry_package_hash = hash-83ea74960c52916ed6acef556c5cb3133a69599bf244ea178130f47bec1fbcd0
canopy_mrv_registry_package_hash_access_token = present; URef value intentionally omitted
```

## Example Contract Transactions

The deployed contract was first called with the clean demo project registration payload:

```text
Entry point: register_project
Transaction hash: b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72
Explorer URL: https://testnet.cspr.live/transaction/b4876886ba0e344a3c91f50fca899f11006e8a4f03ab5b19f2c5de80e9b8cd72
Block height: 8425143
Project ID: KM-MANGROVE-042
Project name: Kampot Mangrove Restoration
Region: Kampot, Cambodia
Methodology: VM0033 tidal wetland restoration
```

The same deployed contract was then called with the clean demo assessment payload:

```text
Entry point: submit_assessment
Transaction hash: 343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082
Explorer URL: https://testnet.cspr.live/transaction/343b57f7ff83a633d89540bd51224708473e2f2013a531fb37bf00fbf4b1d082
Block height: 8425465
Block hash: 36eb9a1bc588becfe0e57ac8d7cba43c4b4fef88cf6927bfd4c177962645b005
Project ID: KM-MANGROVE-042
Evidence hash: sha256:30a8045b87e8bfd35b7c3bf261fdf57af0455707069d03fe1e03412210fc2956
Report hash: sha256:06689677a815a1dd1b9f18fed0668f607009d53441750644628b4328c8e657f2
Score: 91
Verdict: 0 (Issue)
Requested credits: 1280
Execution error: null
```

The deployed contract was then called with the conflict demo assessment payload. This later transaction intentionally freezes the same demo project after conflict evidence; the clean issuance transaction above remains historical on-chain proof. The conflict assessment records zero newly issued credits for that assessment and freezes future issuance; it does not revoke or burn the earlier clean issuance credits.

```text
Entry point: submit_assessment
Transaction hash: 2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a
Explorer URL: https://testnet.cspr.live/transaction/2727298ee62211bd5c0b23c8b0d7405ea7c62a37cbc6673f5132083108303a8a
Block height: 8425807
Block hash: 3375d55d1916ff580bbebb9fdbcc52c932e436555634cf5728a0336d8b651cfd
Project ID: KM-MANGROVE-042
Evidence hash: sha256:0bfb921d0469e34a796fecd5cb990e7e8e0dad6231856416e50291dd99f281b7
Report hash: sha256:4d402729c552982fbbf863ac1ce6314f2acf17bb8db02540803b0aeadccc43e7
Score: 0
Verdict: 2 (Freeze)
Requested credits: 1280
Execution error: null
```

The deployed ABI exposes `submit_assessment.verdict` as `U8`. The clean demo submitted `Issue` as `0`; the conflict demo submitted `Freeze` as `2`, matching the contract enum order.
