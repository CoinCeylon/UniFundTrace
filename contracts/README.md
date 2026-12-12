# UniFundTrace blockchain contracts

UniFundTrace uses two chains for different purposes:

- **Cardano** provides a public, tamper-evident audit record. The Aiken validator
  requires the club treasurer and university officer to approve the same record
  hash before its audit UTxO can be spent.
- **Midnight** keeps a donor's amount and tracking secret private. The contract
  stores a salted commitment and lets the donor prove they know the tracking
  secret without publishing their identity or amount. It records a Cardano batch
  hash as a reference, but does not independently verify Cardano state.

Neither contract can prove that physical cash was actually handed over. That
still requires donor confirmation, independent counting, and bank
reconciliation. Never put donor names, email addresses, phone numbers, medical
documents, wallet seed phrases, or private keys on either chain.

## Current integration status

The web app currently anchors hashes in Cardano Preprod transaction metadata.
These contract sources are not yet deployed or called by the app. A deployed
Cardano script address and Midnight wallet/provider integration are needed
before the app can submit contract calls. Until then, the metadata transactions
remain the app's active Cardano integration.

Use Cardano Preprod and Midnight Preview/Preprod only for development. Do not
commit wallet secrets or deploy contracts that custody real funds.

See the chain-specific READMEs for compilation and contract behavior.
