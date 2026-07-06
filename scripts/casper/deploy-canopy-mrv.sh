#!/usr/bin/env bash
set -euo pipefail

NODE_ADDRESS="${NODE_ADDRESS:-http://65.21.235.219:7777/rpc}"
CHAIN_NAME="${CHAIN_NAME:-casper-test}"
SECRET_KEY="${SECRET_KEY:-}"
WASM_PATH="${WASM_PATH:-contracts/canopy-mrv-registry/target/wasm32-unknown-unknown/release/canopy_mrv_registry.wasm}"
PAYMENT_AMOUNT="${PAYMENT_AMOUNT:-200000000000}"

if [[ -z "$SECRET_KEY" ]]; then
  echo "Set SECRET_KEY to your funded Casper Testnet secret key path." >&2
  exit 1
fi

if [[ ! -f "$WASM_PATH" ]]; then
  echo "WASM not found at $WASM_PATH. Run: cargo odra build -b casper" >&2
  exit 1
fi

casper-client put-transaction session \
  --node-address "$NODE_ADDRESS" \
  --chain-name "$CHAIN_NAME" \
  --secret-key "$SECRET_KEY" \
  --payment-amount "$PAYMENT_AMOUNT" \
  --session-path "$WASM_PATH"
