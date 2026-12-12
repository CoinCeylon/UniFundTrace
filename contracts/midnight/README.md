# Midnight private donation receipt

The Compact contract complements Cardano's public audit trail:

- A campaign verifier registers a random opaque receipt handle, a Cardano batch
  hash, and the donation amount.
- The ledger stores a salted commitment to the amount, not the amount or
  tracking code. The receipt handle is random and must not encode a database
  ID or donor information.
- A donor calls `proveDonation` with the handle, amount, and their 32-byte
  tracking code. The circuit proves the commitment matches without disclosing
  the amount or code.
- The public ledger exposes only campaign configuration, the opaque handle,
  its Cardano batch reference, and the number of registered receipts.

The tracking code must be generated from cryptographically secure randomness
(32 bytes). Do not use a short numeric OTP as the commitment salt; it can be
brute-forced. Keep donor identity and contact details in the existing protected
database, never in the contract. The 32-byte verifier secret must also be
random and kept off-chain. The Cardano batch hash is a public cross-chain
reference only; this contract does not verify Cardano transactions.

## Compile

Install the Compact CLI 0.5.3, install compiler 0.37.0 with
`compact update 0.37.0`, then run from this directory:

```bash
compact compile --skip-zk unifundtrace.compact managed/unifundtrace
```

The generated `managed/` output is a local build artifact. This source is not
yet deployed or connected to the web app; deployment requires a Midnight
wallet/provider and funded testnet account.
