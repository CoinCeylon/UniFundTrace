# UniFundTrace Architecture

## System Overview

UniFundTrace is a three-tier application:

```text
Browser / Mobile Web
  |
  | React 19 + Vite
  | REST JSON over HTTP
  | JWT for protected operations
  v
Spring Boot 3.2 REST API
  |
  | Spring Data JPA
  v
MySQL 8

Browser
  |
  | Mesh SDK
  v
Lace / Eternl Wallet
  |
  v
Cardano Preprod
```

The frontend is responsible for presentation, public tracking, wallet
connection, and constructing Cardano metadata transactions. The backend owns
authentication, role authorization, persistent state, hash generation, and
server-side validation.

## Core Components

| Component | Responsibility |
|---|---|
| React application | Campaign discovery, login, collection, tracking, dashboard, and finance views |
| Authentication context | Stores the JWT and current user in local storage |
| Axios API client | Calls backend routes and adds the bearer token |
| Spring controllers | Expose REST resources and apply HTTP validation |
| Spring Security | JWT filtering, stateless sessions, CORS, public routes, and role authorization |
| JPA repositories | Persist campaigns, users, donations, batches, and expenses |
| Hash utilities | Generate SHA-256 commitments and audit payload hashes |
| MySQL | Stores operational and audit-reference data |
| Mesh SDK | Builds, signs, and submits Cardano metadata transactions |

## Domain Model

```text
User
  |- created campaigns
  |- collected donations
  |- collection batches
  |- submitted/approved expenses

Campaign
  |- target, collected, and spent amounts
  |- status: PENDING / APPROVED / CLOSED
  |- optional Cardano approval transaction hash
  |- donations
  |- collection batches
  |- expenses

Donation
  |- campaign and collector
  |- donor name and optional contact
  |- amount and tracking code
  |- SHA-256 privacy commitment
  |- optional collection batch
  |- donor confirmation state

CollectionBatch
  |- campaign and treasurer
  |- total amount and donation count
  |- batch SHA-256 hash
  |- optional bank-slip URL
  |- optional Cardano transaction hash

Expense
  |- campaign and submitting treasurer
  |- amount, description, and bill URL
  |- bill SHA-256 hash
  |- approval state and approving officer
  |- optional Cardano transaction hash
```

## Request Flow

### Protected operations

1. The frontend sends a bearer JWT.
2. `JwtAuthFilter` validates the token and loads the authenticated principal.
3. `@PreAuthorize` checks the required role.
4. The controller validates the request and loads domain entities.
5. JPA persists transactional changes.
6. DTO records return only defined API fields.

### Public donor tracking

1. The donor opens a QR link or enters a tracking code.
2. The public endpoint normalizes the code to uppercase.
3. The backend finds the corresponding donation.
4. The response includes the donor's contribution, campaign state, commitment,
   batch Cardano transaction, and approved expenses.
5. The confirmation endpoint sets only the donation confirmation flag.

The tracking code is a bearer receipt identifier and should be protected like
a private reference.

## Security Boundaries

- Campaign discovery, health, authentication, and public tracking are public.
- Campaign, donation, batch, expense, and finance operations require JWT access.
- Volunteers and treasurers can collect; treasurers can batch and submit expenses.
- Officers can approve campaigns and expenses.
- Officer registration requires `app.officer-code`.
- Passwords are hashed with BCrypt.
- JWT sessions are stateless.
- CORS is restricted by configured origins.

The application should add rate limiting, stronger audit logging, wallet
identity binding, secure file storage, key rotation, and monitoring before
production use.

## Hashing and Audit Evidence

### Donation commitment

The backend hashes:

```text
campaign ID | tracking code | amount | donor name
```

The resulting SHA-256 commitment identifies the donation record internally and
is included in public tracking responses. It is not a secrecy protocol and is
not sufficient on its own to authenticate a donor.

### Collection batch

The backend combines:

```text
campaign ID | batch amount | comma-separated donation commitments
```

It stores the SHA-256 batch hash and optionally a Cardano transaction hash.

### Expense

The backend uses a supplied bill hash or hashes:

```text
campaign ID | amount | description | bill URL
```

The expense approval transaction is stored only after the officer approves the
expense.

## Cardano Integration

The browser constructs a Mesh transaction with structured label-674 metadata:

```text
UniFundTrace
event label
proof hash
application name
timestamp
```

The wallet signs and submits the transaction. The resulting transaction hash is
stored in MySQL and displayed as a Cardanoscan Preprod link.

The active implementation uses transaction metadata. The Aiken validator source
is not yet deployed and the frontend does not create or spend validator UTxOs.

## Deployment View

Development deployment:

- Backend: `localhost:8080`
- Frontend: `localhost:5173`
- MySQL: `localhost:3306`
- Cardano network: Preprod

Production deployment requires separate database credentials, a secret manager,
TLS termination, persistent file storage, backups, monitoring, HTTPS tracking
links, and network-controlled CORS and API access.
