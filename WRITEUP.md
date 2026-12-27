# Write-up: what got in my way

## Task 1 — testnet transfers
- `@solana/web3.js` latest (v3) broke the classic API: `Keypair.generate().publicKey`
  is undefined and the error (`undefined is not iterable`) gives no hint. Pinning
  `1.98.0` fixed it. The quick-start should name a known-good web3.js version.
- `requestAirdrop` returns `-32601 method not available through this endpoint`, so
  the faucet website is the only way to fund a wallet — that breaks scripted/CI
  flows. A rate-limited airdrop method or a faucet API would help a lot.
- `getHealth` returned an empty body while `getVersion` worked
  (`solana-core 1.18.26`, `solieum-node 0.1.0`), which made "is the RPC up?"
  harder to answer than it should be.
- The `processed` commitment tip in the quick-start is essential; reading at
  `confirmed` right after sending errors until the network catches up.
- `getTransaction`/`getBlock` are unavailable, so reading results back means
  `getSignatureStatuses`/`getBalance` or the explorer. Documented, but surprising
  if you come from Solana tooling that assumes them.
- The failing-transaction behaviour is genuinely nice: an over-balance transfer is
  refused at submission with the program error and costs nothing, instead of
  landing and burning a fee like on Solana.

## Task 2 — Cradle contract
- CradleScript itself is readable (blueprint/store/action/ensure/dispatch), but
  examples are scattered across the brochure, /solve page and Studio; one
  canonical "hello contract" in the developer docs would shorten the ramp.
- Studio compile taught several sharp edges, each fixed from the compiler
  message or an official example: CradleScript has no char/string literals at
  all, so a Solidity-style require with a quoted reason is a parse error —
  errors are bare identifiers in ensure(condition, ErrorName), as in the
  official TipJar example, and both contracts here contain no quote
  characters anywhere, comments included. Locals need explicit types
  (let amount: amount = saved;), maps use angle brackets
  (map<address, amount>, per the official token example), and error codes
  must be built-in (GoalNotMet, NotOwner, Insufficient, ...) or declared with
  error Name; — a made-up GoalNotReached was rejected. After those fixes
  both contracts compile in Cradle Studio with the security gate passed:
  piggy_bank 0 findings, 13 ABI, 1613 bytes EVM bytecode; vault_fixed
  1 advisory NOTE (unused owner), 10 ABI, 1798 bytes.
- Programs on Solieum public networks are fixed at launch, so a Cradle contract
  reaches Solieum by being compiled by CRADLE to its native Solana program (the
  artifact Solieum's VM executes) and included in a network launch / program set
  by the Solieum team — there is no permissionless deploy to devnet/testnet in
  this bounty. That path deserves one explicit paragraph in the docs.

## Task 3 — fixing the vulnerable vault
- The original vault paid out before debiting the stored balance, so the recorded
  balance never dropped during the payout window; repeating/re-entering the
  withdraw could take out more than was deposited. The fix keeps the function but
  checks the balance, debits first with checked arithmetic, and only then
  dispatches — after that, a second withdraw sees the reduced balance and is
  refused with `Insufficient`.

## Friction summary
Version pinning, no programmatic faucet, empty `getHealth`, missing
`getTransaction`, and the deploy path being implicit were the main bumps.
Everything else — RPC compatibility, refusal-at-submission, CradleScript guards —
worked as documented.
