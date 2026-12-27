# Solieum Testnet Builder Bounty — submission

## Run (Task 1: testnet transfers)
```bash
npm install
node transfer.js            # creates wallet.json (testnet only), prints address
# fund the printed address at https://faucet.solieum.com/testnet/ (0.1 SOL/day)
node transfer.js            # sends a transfer, reads it back, then sends a failing tx
```
Optional: `node transfer.js <recipientPubkey> <solAmount>`

Notes: RPC `https://rpc.testnet.solieum.com/solana` (chain id 6666), commitment
`processed`. `@solana/web3.js` is pinned to 1.98.0 — v3 changed the API
(`Keypair.generate().publicKey` is undefined there) and the script breaks.

## Contracts (Task 2 + 3)
- `contracts/piggy_bank.cradle` — original CradleScript contract: anyone deposits
  toward a goal, owner withdraws only after the goal is reached.
- `contracts/vault_fixed.cradle` — fixed vulnerable vault sample: balance check +
  accounting before payout + checked arithmetic.

Build/test both in Cradle Studio (https://cradle.solvelang.com/): paste the file,
Build, run test transactions, screenshot code + build + results for the video.
For Task 3, fork the exact `vault.cradle` sample in Studio and apply the same fix
shape to its identifiers until the USVE warning disappears.

## Write-up
See `WRITEUP.md`.

## Video (~2 min)
Record: 1) `node transfer.js` run incl. the refused failing tx, 2) Cradle Studio
build + test txs for piggy_bank, 3) vault sample USVE warning before/after fix.
