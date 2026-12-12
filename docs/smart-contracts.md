# Smart Contracts and Blockchain Evidence

## Overview

UniFundTrace uses blockchain systems for different kinds of evidence:

- **Cardano** provides a public, timestamped audit reference for campaign,
  batch, and expense hashes.
- **Midnight** provides source for private donation commitments and proofs.
- **MySQL** remains the application of record for operational, personal, and
  institutional data.

No blockchain integration proves the existence or delivery of physical cash.
Physical custody still requires independent counting, receipts, donor
confirmation, bank reconciliation, and institutional authorization.

## Active Integration: Cardano Preprod Metadata

The running web application uses Mesh SDK in the browser to submit Cardano
Preprod transactions containing structured CIP-20 metadata.

The transaction metadata includes:

```json
{
  "msg": ["UniFundTrace", "event-label", "proof-hash"],
  "app": "UniFundTrace",
  "event": "event-label",
  "proofHash": "proof-hash",
  "timestamp": "ISO-8601 timestamp"
}
```

UniFundTrace stores the resulting transaction hash and displays it through
Cardanoscan Preprod links.

This active integration does not require a deployed Aiken script.

## Aiken Cardano Audit Validator

The [Aiken validator](../contracts/cardano/validators/audit_record.ak) defines
an audit datum containing:

- Campaign ID
- Record ID
- Record hash
- Treasurer verification-key hash
- Officer verification-key hash

The `Approve` redeemer requires:

- The treasurer and officer keys to be distinct
- The submitted hash to match the datum hash
- Both approval keys to sign the transaction

The validator protects approval of an existing hash; it does not hold funds or
prove that an underlying physical receipt is genuine.

### Aiken status

- Source is present
- Authorization tests are present
- Contract is not deployed
- Web application does not create or spend validator UTxOs

Build instructions are available in
[contracts/cardano/README.md](../contracts/cardano/README.md).

## Midnight Compact Receipt Contract

The [Compact contract](../contracts/midnight/unifundtrace.compact) describes a
private donation receipt:

- A campaign verifier key derives from a secret and campaign ID.
- A random opaque receipt handle identifies the private record.
- The ledger stores a commitment to amount and tracking code.
- The receipt stores a Cardano batch hash as a public cross-chain reference.
- `proveDonation` checks the commitment without publishing amount or code.

The contract does not verify a Cardano transaction or establish physical cash
transfer.

### Midnight status

- Source is present
- The contract is not deployed
- A Midnight wallet/provider is not connected
- The web application does not call the contract
- The 32-byte tracking code and verifier secret must remain cryptographically
  secure and off-chain

Build instructions are available in
[contracts/midnight/README.md](../contracts/midnight/README.md).

## Data Placement Policy

### Safe to anchor or publish

- Campaign IDs
- Record IDs
- Opaque receipt handles
- Public SHA-256 hashes
- Cardano batch references
- Transaction hashes
- Approval timestamps

### Keep off-chain

- Donor names
- Email addresses
- Phone numbers
- Medical documents
- Bill images with personal or sensitive data
- Wallet seed phrases
- Private keys
- Verifier secrets
- Weak tracking codes or predictable identifiers

## Integration Roadmap

Before contract integration becomes authoritative:

1. Deploy Cardano and Midnight testnet contracts.
2. Bind treasurer and officer identities to approved wallet public keys.
3. Replace the browser-supplied metadata transaction with verified backend
   record generation and audit logging.
4. Add contract UTxO creation and spending flows.
5. Connect a Midnight wallet/provider and funded test account.
6. Verify contract outputs against database batch and expense records.
7. Add independent evidence review and reconciliation.
8. Preserve all testnet limitations until a production legal and operational
   process is complete.

### Midnight Status
- Source is present and **compiled** (`compact compile --skip-zk unifundtrace.compact managed/unifundtrace`)
- Local **Midnight Proof Server** is running on `http://localhost:6300`
- Contract is not yet deployed to Midnight Testnet or called directly from the React web UI (the live web app currently uses SHA-256 privacy commitments + Cardano Preprod metadata)
