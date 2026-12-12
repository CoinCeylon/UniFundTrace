# UniFundTrace Documentation

This directory contains the technical documentation for UniFundTrace. The
top-level [README](../README.md) provides installation and project setup,
while these documents explain system structure and workflows.

## Documentation Index

| Document | Description |
|---|---|
| [Architecture](architecture.md) | Services, components, data flow, security boundaries, and deployment view |
| [User Flows](user-flows.md) | End-to-end flows for campaigns, cash collection, batches, expenses, and tracking |
| [Smart Contracts](smart-contracts.md) | Cardano and Midnight contract roles, metadata, limitations, and integration status |
| [Blockchain Contracts](../contracts/README.md) | Contract overview and active versus prototype integration status |
| [Cardano Contract](../contracts/cardano/README.md) | Aiken validator behavior and build instructions |
| [Midnight Contract](../contracts/midnight/README.md) | Compact private receipt behavior and build instructions |

## Documentation Scope

- **User-facing behavior:** [User Flows](user-flows.md)
- **Implementation structure:** [Architecture](architecture.md)
- **On-chain evidence:** [Smart Contracts](smart-contracts.md)
- **Local setup:** [Top-level README](../README.md)
- **Frontend setup:** [Frontend README](../frontend/README.md)

## Important Concepts

### Proof is not physical custody

Hashes and blockchain metadata improve evidence integrity, but they cannot prove
that cash was physically collected, counted, handed over, or deposited. Real
deployment requires independent counting, bank reconciliation, receipts,
authorization records, and institutional controls.

### Public and private data

Do not place donor names, phone numbers, medical information, documents,
wallet seed phrases, or private keys on Cardano or Midnight. Personal and
financial records remain in the protected application database. The blockchain
stores hashes and public audit references.

### Integration status

The running application currently anchors SHA-256 hashes in Cardano Preprod
CIP-20 transaction metadata. The Aiken and Compact source contracts are not
deployed or called by the application yet.
