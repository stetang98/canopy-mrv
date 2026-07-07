#!/usr/bin/env bash
set -euo pipefail

NODE_ADDRESS="${NODE_ADDRESS:-https://node.testnet.casper.network}"
CHAIN_NAME="${CHAIN_NAME:-casper-test}"
SECRET_KEY="${SECRET_KEY:-}"
WASM_PATH="${WASM_PATH:-contracts/canopy-mrv-registry/wasm/CanopyMrvRegistry.wasm}"
PACKAGE_HASH_KEY="${PACKAGE_HASH_KEY:-canopy_mrv_registry_package_hash}"
PAYMENT_AMOUNT="${PAYMENT_AMOUNT:-300000000000}"
GAS_PRICE_TOLERANCE="${GAS_PRICE_TOLERANCE:-1}"

if [[ -z "$SECRET_KEY" ]]; then
  echo "Set SECRET_KEY to your funded Casper Testnet secret key path." >&2
  exit 1
fi

if [[ ! -f "$WASM_PATH" ]]; then
  echo "WASM not found at $WASM_PATH. Run: cargo odra build" >&2
  exit 1
fi

echo "Deploying CanopyMRV registry to $CHAIN_NAME via $NODE_ADDRESS"
echo "WASM: $WASM_PATH"
echo "Package hash key: $PACKAGE_HASH_KEY"

if ! OUTPUT="$(casper-client put-transaction session \
  --node-address "$NODE_ADDRESS" \
  --chain-name "$CHAIN_NAME" \
  --secret-key "$SECRET_KEY" \
  --payment-amount "$PAYMENT_AMOUNT" \
  --gas-price-tolerance "$GAS_PRICE_TOLERANCE" \
  --standard-payment true \
  --install-upgrade \
  --wasm-path "$WASM_PATH" \
  --session-arg "odra_cfg_package_hash_key_name:string:'$PACKAGE_HASH_KEY'" \
  --session-arg "odra_cfg_allow_key_override:bool:'true'" \
  --session-arg "odra_cfg_is_upgradable:bool:'true'" \
  --session-arg "odra_cfg_is_upgrade:bool:'false'" 2>&1)"; then
  printf '%s\n' "$OUTPUT" >&2
  exit 1
fi

printf '%s\n' "$OUTPUT"

TRANSACTION_HASH="$(printf '%s\n' "$OUTPUT" | sed -nE 's/.*([A-Fa-f0-9]{64}).*/\1/p' | head -n 1)"

if [[ -n "$TRANSACTION_HASH" ]]; then
  echo
  echo "Transaction hash: $TRANSACTION_HASH"
  echo "Check status:"
  echo "casper-client get-transaction --node-address \"$NODE_ADDRESS\" \"$TRANSACTION_HASH\""
else
  echo
  echo "No transaction hash was parsed from casper-client output. Review the output above." >&2
fi
