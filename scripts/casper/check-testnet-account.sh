#!/usr/bin/env bash
set -euo pipefail

NODE_ADDRESS="${NODE_ADDRESS:-https://node.testnet.casper.network}"
ACCOUNT_IDENTIFIER="${ACCOUNT_IDENTIFIER:-}"

if [[ -z "$ACCOUNT_IDENTIFIER" ]]; then
  echo "Set ACCOUNT_IDENTIFIER to a public key hex file, public key hex string, or account-hash-..." >&2
  exit 1
fi

echo "Node: $NODE_ADDRESS"
echo "Account: $ACCOUNT_IDENTIFIER"
echo

echo "Account information:"
casper-client get-account \
  --node-address "$NODE_ADDRESS" \
  --account-identifier "$ACCOUNT_IDENTIFIER"

echo
echo "Main purse balance:"
casper-client query-balance \
  --node-address "$NODE_ADDRESS" \
  --purse-identifier "$ACCOUNT_IDENTIFIER"
