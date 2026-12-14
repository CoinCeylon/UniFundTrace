# 🐛 UniFundTrace

<div align="center">

![Project Status](https://img.shields.io/badge/Status-Hackathon%20Prototype-orange?style=for-the-badge)
![Team](https://img.shields.io/badge/Team-Zentrox-red?style=for-the-badge)
![Event](https://img.shields.io/badge/Event-UniHack%202026-blue?style=for-the-badge)
![License](https://img.shields.io/badge/License-Apache%202.0-green?style=for-the-badge)

![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Cardano](https://img.shields.io/badge/Cardano-Preprod-0033AD?style=for-the-badge&logo=cardano&logoColor=white)
![Midnight](https://img.shields.io/badge/Midnight-Compact%20Contracts-512DA8?style=for-the-badge)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

> A transparent donation-tracking and accountability platform for university fundraising — combining blockchain verification with privacy-focused donation tracking.

**Built by Team Zentrox for UniHack 2026 — Blockchain for Real-World Adoption.**

[🎥 Demo Video](https://drive.google.com/file/d/15ZRTj2T0WnJnI5_KztIr3B7soXD_17il/view?usp=sharing) · [📖 Project Documentation](docs/README.md) · [📜 Smart Contracts](contracts/README.md)

</div>

---

## 📖 1. About the Project

### 🎯 Problem

When Sri Lankan university clubs collect physical cash for medical help, disaster relief, or community projects, donors often hesitate:

- "Will this cash reach the intended cause?"
- "How was it spent, and can I check without exposing my personal details?"

Donors usually receive no durable receipt. Cash passes through several hands before reaching the treasurer. Approvals and bills are handled informally, outside one auditable record.

### 💡 Solution

**UniFundTrace** connects cash collection to a transparent and auditable record through blockchain technology.

The system follows five main stages:

1. **Campaign Approval:** A university officer approves a campaign. The approval hash is recorded on Cardano Preprod.
2. **Cash Receipts:** A volunteer records a cash donation and receives a unique tracking code (`UFT-XXXXXXXX`) and QR code. Donor contact details remain in the application database.
3. **Cash Handover:** The treasurer verifies unbatched donations as a batch. The batch hash is recorded on Cardano Preprod.
4. **Expense Management:** The treasurer submits an expense with an optional bill upload. The officer approves it, and the expense hash is recorded on Cardano Preprod.
5. **Public Tracking:** A donor enters their tracking code or opens the QR link to view their contribution, campaign progress, cash handover proof, and approved expenses without seeing other donors' information.

---

## 🎥 2. Demo Video

Replace the placeholder below with the final unlisted YouTube link before submission.

**Demo Video:** [Watch UniFundTrace Demo](https://drive.google.com/file/d/15ZRTj2T0WnJnI5_KztIr3B7soXD_17il/view?usp=sharing)

The demonstration should cover:

- Campaign approval by a University Officer.
- Cash donation collection by a Volunteer.
- QR-code receipt generation and sharing.
- Public donation tracking.
- Cash batch verification by the Treasurer.
- Expense submission and approval.
- Blockchain transaction verification.
- Financial reporting and accountability.

---

## ✨ 3. Key Features

### 🌍 Campaign and Role Workflows

- Public list of approved campaigns.
- Campaign targets, collected amounts, and spending progress.
- Dedicated Volunteer, Treasurer, and University Officer roles.
- Officer-controlled campaign approval.
- Officer access code for registration.

### 💰 Cash Donation Receipts

- Unique `UFT-XXXXXXXX` tracking codes.
- QR codes for public donation tracking links.
- WhatsApp and SMS sharing links.
- Optional donor phone number.
- Public donor confirmation.
- Public tracking does not show other donors' names or contact details.

### 🧾 Financial Accountability

- Collection batches with total amount and donation count.
- Batch SHA-256 hashes.
- Expense submission with optional JPG, PNG, or PDF bills.
- Bill SHA-256 hashes.
- Officer approval and approval timestamps.
- Campaign finance reports containing:

  - Total collected.
  - Verified cash.
  - Approved spending.
  - Pending spending.
  - Available balance.
  - Collector totals.
  - Income history.
  - Expense history.

### 🔗 Blockchain Evidence

- Cardano Preprod CIP-20-style metadata under label `674`.
- Campaign approval, cash batch, and expense proof links.
- Transaction hashes stored in MySQL.
- Public links to Cardanoscan Preprod.
- Midnight Compact smart contract prototype for private donation commitments and proofs.
- Aiken validator prototype for multi-party authorization.

### 🔐 Security

- BCrypt password hashing.
- JWT authentication.
- Stateless Spring Security sessions.
- Role-based endpoint authorization.
- Configurable CORS allow-list.
- Input validation.
- Centralized API error handling.

---

## 🎯 4. Target Audience

UniFundTrace is designed for organizations and individuals involved in university fundraising.

| Audience | Purpose |
|:---|:---|
| 🎓 University Clubs and Societies | Run transparent fundraising campaigns |
| 👥 Volunteers | Record cash donations and issue tracking receipts |
| 💼 Club Treasurers | Verify batches and submit expense evidence |
| 🏛️ University Officers | Approve campaigns and expenses |
| 💰 Public Donors | Confirm and track their own contributions |
| 👨‍🏫 Faculty Advisors and Administrators | Review campaign finances and accountability evidence |

---

## 👥 5. User Roles

| Role | Responsibilities |
|:---|:---|
| **Volunteer** | Records donations for approved campaigns and generates tracking codes and QR receipts |
| **Treasurer** | Creates campaigns, verifies cash batches, submits expenses, and uploads bills |
| **University Officer** | Approves campaigns and expenses and reviews finance reports |
| **Public Donor** | Tracks a contribution using the code and confirms it |

---

## 🏗️ 6. System Architecture

UniFundTrace follows a client-server architecture with a separate blockchain integration layer.

### Architecture Diagram

```text
┌──────────────────────────────────────────────────────────────┐
│                   FRONTEND APPLICATION                       │
│                                                              │
│              React 19 + TypeScript + Vite                    │
│                    Tailwind CSS 4                            │
│                                                              │
│  ┌──────────────────┐       ┌───────────────────────────┐    │
│  │  Staff Dashboard │       │      Public Portal        │    │
│  │                  │       │                           │    │
│  │  Volunteer       │       │  Campaign Discovery       │    │
│  │  Treasurer       │       │  Donation Tracking        │    │
│  │  Officer         │       │  QR Code Receipts         │    │
│  │  Finance         │       │  Expense Transparency     │    │
│  └────────┬─────────┘       └─────────────┬─────────────┘    │
└───────────┼───────────────────────────────┼──────────────────┘
            │                               │
            └────────── HTTP / JSON ────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                     BACKEND API                              │
│                                                              │
│                    Spring Boot 3.2.5                         │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ REST APIs    │  │ Spring Data  │  │ Spring Security  │   │
│  │              │  │ JPA          │  │ JWT + BCrypt     │   │
│  └──────────────┘  └──────────────┘  └──────────────────┘   │
└────────────────────────────┬─────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────┐
│                       MYSQL 8                                │
│                                                              │
│   Users · Campaigns · Donations · Batches · Expenses         │
└──────────────────────────────────────────────────────────────┘


                   BLOCKCHAIN INTEGRATION

┌──────────────────────────────────────────────────────────────┐
│                   BROWSER WALLET LAYER                       │
│                                                              │
│                  Mesh SDK + Lace / Eternl                    │
└────────────────────────────┬─────────────────────────────────┘
                             │
                             ▼
┌──────────────────────────────────────────────────────────────┐
│                    CARDANO PREPROD                           │
│                                                              │
│       Campaign Approval · Cash Batch · Expense Proofs        │
└──────────────────────────────────────────────────────────────┘


                   PRIVACY CONTRACT PROTOTYPE

┌──────────────────────────────────────────────────────────────┐
│                       MIDNIGHT                                │
│                                                              │
│              Compact Smart Contract                           │
│          Private Donation Commitments and Proofs              │
│                                                              │
│                 Compiled Locally                              │
│                 Not Yet Deployed                              │
└──────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibilities |
|:---|:---|
| **Frontend** | UI, public tracking, wallet connection, hash calculation, and Cardano transaction submission |
| **Backend** | Authentication, role authorization, validation, persistence, batch hashing, expense hashing, file uploads, and finance reporting |
| **Database** | Stores users, campaigns, donations, batches, expenses, and transaction references |
| **Cardano** | Records verifiable transaction metadata for approvals and financial events |
| **Midnight** | Provides a prototype for future privacy-preserving donation proofs |

---

## 🛠️ 7. Technology Stack

| Area | Technology | Purpose |
|:---|:---|:---|
| **Frontend** | React 19, TypeScript, Vite 8, React Router 7 | Interactive user interface |
| **UI** | Tailwind CSS 4 | Responsive UI styling |
| **QR Codes** | `qrcode.react` | Donation receipt QR generation |
| **HTTP Client** | Axios | API communication |
| **Cardano Client** | `@meshsdk/core`, `@meshsdk/react` | Blockchain integration |
| **Wallet** | Lace or Eternl | Cardano transaction signing |
| **Backend** | Spring Boot 3.2.5, Java 17 | REST API and business logic |
| **Security** | Spring Security, BCrypt, JJWT | Authentication and authorization |
| **Persistence** | Spring Data JPA / Hibernate | Database operations |
| **Database** | MySQL 8 | Relational data storage |
| **Blockchain** | Cardano Preprod | Verifiable transaction records |
| **Smart Contracts** | Aiken / Plutus V3 | Cardano validator prototype |
| **Privacy Contracts** | Midnight Compact | Private donation proof prototype |

---

## 🔗 8. Blockchain Integration

UniFundTrace explores both Cardano and Midnight to support transparency and privacy in university fundraising.

### 🔵 8.1 Cardano — Active Integration

The browser uses Mesh SDK and a Lace or Eternl wallet to submit transactions containing structured metadata under label `674` on Cardano Preprod.

#### Transaction Metadata

The metadata follows this structure:

```json
{
  "msg": [
    "UniFundTrace",
    "EVENT:ID",
    "proof-hash"
  ],
  "app": "UniFundTrace",
  "event": "EVENT:ID",
  "proofHash": "proof-hash",
  "timestamp": "ISO-8601 timestamp"
}
```

#### Blockchain Records

| Record | Actor | Hash |
|:---|:---|:---|
| Campaign Approval | University Officer | SHA-256 of campaign ID, title, club, and target |
| Cash Batch | Treasurer | SHA-256 of campaign ID, amount, and donation commitments |
| Expense Approval | University Officer | SHA-256 of the bill file or expense details |

**Privacy Architecture:**

- Only hashes and public transaction references are written to Cardano.
- Donor names and phone numbers remain off-chain.
- Bill files remain off-chain.
- The backend stores transaction hashes.
- Public tracking pages provide Cardanoscan Preprod links.

### 🟣 8.2 Cardano — Aiken Contract Prototype

[`contracts/cardano/`](contracts/cardano/) contains an Aiken validator designed to require distinct Treasurer and Officer signatures for the same record hash.

**Development Status:**

- Aiken validator source is available.
- Aiken tests are included.
- The contract is not deployed.
- The web application does not create or spend validator UTxOs.

### 🟪 8.3 Midnight — Compact Contract Prototype

[`contracts/midnight/`](contracts/midnight/) contains a Compact contract designed for private donation commitments and proofs.

**Development Status:**

- Compact contract source is available.
- Generated artifacts exist under `contracts/midnight/managed/`.
- The contract is not deployed to Midnight Testnet.
- The application does not call `registerDonation` or `proveDonation`.
- Current donor privacy comes from off-chain personal data and SHA-256 commitments, not from a Midnight zero-knowledge proof.

<badge color="info">Important implementation distinction</badge>

Cardano Preprod metadata anchoring is the working blockchain integration in the application. Midnight is currently a compiled contract prototype and has not yet been integrated into the live donation workflow.

For more information, see the [Smart Contract Documentation](contracts/README.md).

---

## 🔄 9. Data Flow

The following diagram illustrates the donation lifecycle.

```text
                 DONOR GIVES CASH
                        │
                        ▼
             VOLUNTEER RECORDS DONATION
                        │
             ┌──────────┼──────────┐
             ▼          ▼          ▼
          UFT Code   QR Link   SHA-256
             │          │      Commitment
             └──────────┼──────────┘
                        │
                        ▼
             TREASURER VERIFIES CASH
                        │
             ┌──────────┼──────────┐
             ▼          ▼          ▼
          Batch     Batch Hash   Cardano
          Total                  Metadata
                        │
                        ▼
              TREASURER SUBMITS
                   EXPENSE
                        │
             ┌──────────┼──────────┐
             ▼          ▼          ▼
          Bill File  Bill Hash  Expense
                                Details
                        │
                        ▼
              OFFICER APPROVES
                   EXPENSE
                        │
                        ▼
                CARDANO PROOF
                        │
                        ▼
              PUBLIC DONATION
                  TRACKING
                        │
             ┌──────────┼──────────┐
             ▼          ▼          ▼
         Donation   Campaign   Approved
         Details    Progress   Expenses
```

---

## 🚀 10. Getting Started

Follow these steps to set up UniFundTrace locally.

### 📋 Prerequisites

Make sure the following tools are installed:

- **Java 17 or newer**
- **Maven 3.9 or newer**
- **MySQL 8**
- **Node.js 20 or newer**
- **npm**
- **Lace or Eternl Wallet** configured for Cardano Preprod
- Test ADA from the [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet)

### 1. Clone the Repository

```powershell
git clone https://github.com/CoinCeylon/UniFundTrace.git
cd UniFundTrace
```

### 2. Create the Database

Start MySQL and create the database:

```sql
CREATE DATABASE unifundtrace;
```

The configured JDBC URL can also create it automatically if the MySQL account has permission.

### 3. Configure the Backend

Create:

`backend/src/main/resources/application-local.properties`

Add your configuration values:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

app.jwt.secret=REPLACE_WITH_A_LONG_RANDOM_SECRET
app.officer-code=REPLACE_WITH_A_PRIVATE_OFFICER_CODE

app.seed=true
```

**Configuration Details:**

- `application-local.properties` is ignored by Git.
- `app.seed=true` creates demo accounts and sample data.
- Set `app.seed=false` after the initial seeding if you want an empty database.
- `app.officer-code` is required for registering a University Officer account.

### 4. Start the Backend

Open a terminal:

```powershell
cd backend
mvn spring-boot:run
```

Backend URL:

`http://localhost:8080`

Health check:

`http://localhost:8080/api/health`

### 5. Start the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

The frontend will be available at:

**http://localhost:5173**

### 6. Configure the Frontend for a LAN or Deployed Host

Create `frontend/.env.local` when the frontend or backend is not running on localhost.

```text
VITE_API_URL=http://YOUR-HOST-IP:8080/api
VITE_PUBLIC_URL=http://YOUR-HOST-IP:5173
```

For accessing the application from a phone on the same Wi-Fi network, start Vite with:

```powershell
npm run dev -- --host
```

Restart Vite after changing environment variables.

### 7. Configure the Cardano Wallet

1. Install Lace or Eternl.
2. Switch the wallet network to **Cardano Preprod**.
3. Request test ADA from a Preprod faucet.
4. Open the UniFundTrace Dashboard.
5. Click **Connect Wallet**.
6. Select the wallet and approve the requested connection.

The wallet is required for campaign approval, cash batch anchoring, and expense approval.

---

## 🔑 11. Demo Accounts

The demo seeder creates the following accounts when `app.seed=true`.

<badge color="success">Demo password: demo123 for all accounts</badge>

| Role | Email | Password |
|:---|:---|:---|
| 🏛️ University Officer | `officer@demo.lk` | `demo123` |
| 💼 Club Treasurer | `treasurer@demo.lk` | `demo123` |
| 👥 Volunteer | `volunteer@demo.lk` | `demo123` |

**Note:** Demo accounts are for local testing only. Replace or remove them before any public deployment.

---

## 🧪 12. Judge Testing Guide

Use the seeded accounts to test the complete fundraising workflow.

### Step 1: Start the Application

1. Start MySQL.
2. Start the Spring Boot backend.
3. Start the React frontend.
4. Confirm that the backend health endpoint returns `UP`.
5. Connect Lace or Eternl on Cardano Preprod.

### Step 2: Approve a Campaign

1. Sign in as the University Officer.
2. Open the Dashboard.
3. Find the pending campaign **Books for a village school**.
4. Click **Approve and Record on Cardano**.
5. Confirm the transaction using the connected wallet.

### Step 3: Record a Donation

1. Sign in as the Volunteer.
2. Open the donation recording page.
3. Select an approved campaign.
4. Enter the donor details and donation amount.
5. Confirm the donation and generate the tracking code.

A unique `UFT-XXXXXXXX` tracking code and QR code will be generated.

### Step 4: Track the Donation

Open:

```text
http://localhost:5173/track/YOUR-CODE
```

Replace `YOUR-CODE` with the generated tracking code.

The tracking page displays the contribution, campaign progress, and handover status without exposing other donors' names.

### Step 5: Verify the Cash Batch

1. Sign in as the Treasurer.
2. Open the Dashboard.
3. Click **Verify Cash and Record on Cardano**.
4. Confirm the transaction using the connected wallet.

The donation tracking page will now display the cash handover proof.

### Step 6: Submit and Approve an Expense

**Treasurer:**

1. Open the Dashboard.
2. Click **Add Expense**.
3. Enter the expense details.
4. Optionally attach a JPG, PNG, or PDF bill.

**University Officer:**

1. Open the Dashboard.
2. Find the submitted expense.
3. Click **Approve and Record on Cardano**.
4. Confirm the transaction using the connected wallet.

### Step 7: View the Finance Report

1. Sign in as the University Officer.
2. Navigate to **Finance**.
3. Review total collections, verified cash, spending, pending expenses, collector totals, income history, and expense history.

**Blockchain Verification:**

Each Cardano proof link opens the corresponding transaction on Cardanoscan Preprod. The transaction metadata is available under label `674`.

**Important:** The seeded campaign already contains sample donations and an approved expense, but its seeded batch and expense do not include live Cardano transaction hashes. Use a newly created campaign or perform a new batch/expense operation to test live Cardano proofs.

---

## ⚙️ 13. Configuration Reference

### Backend Configuration

| Property | Environment Variable | Default |
|:---|:---|:---|
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` | Local MySQL `unifundtrace` database |
| `spring.datasource.username` | `SPRING_DATASOURCE_USERNAME` | MySQL default/environment-specific |
| `spring.datasource.password` | `SPRING_DATASOURCE_PASSWORD` | Environment-specific |
| `app.jwt.secret` | `JWT_SECRET` | Development-only default |
| `app.jwt.expiration-ms` | `JWT_EXPIRATION_MS` | `86400000` |
| `app.cors.allowed-origins` | `CORS_ORIGINS` | `http://localhost:5173` |
| `app.officer-code` | `OFFICER_CODE` | Blank |
| `app.seed` | `APP_SEED` | `false` |

### Frontend Configuration

| Variable | Purpose |
|:---|:---|
| `VITE_API_URL` | Backend API base URL; defaults to `http://localhost:8080/api` |
| `VITE_PUBLIC_URL` | Public frontend origin used in QR links and sharing messages |

---

## 📡 14. API Overview

| Route Group | Purpose |
|:---|:---|
| `/api/auth` | Registration and login |
| `/api/health` | Health check |
| `/api/campaigns` | Campaign discovery and management |
| `/api/donations` | Donation recording and campaign donation lists |
| `/api/batches` | Cash batch creation and Cardano transaction attachment |
| `/api/expenses` | Expense submission, approval, and listing |
| `/api/finance` | Campaign finance reports |
| `/api/public` | Public donation tracking and confirmation |
| `/api/files` | Bill upload and retrieval |

**Access Control:**

Campaign GET requests, authentication, health, public tracking, and file GET requests are public. Other operations require JWT authentication and role authorization.

---

## 📂 15. Project Structure

```text
UniFundTrace/
│
├── backend/
│   ├── src/main/java/com/unifundtrace/backend/
│   │   ├── config/          # Demo data seeder
│   │   ├── controller/      # REST endpoints
│   │   ├── dto/             # API request/response models
│   │   ├── entity/          # JPA entities
│   │   ├── exception/       # Global error handling
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT and authorization
│   │   ├── service/         # Current-user helper
│   │   └── util/            # Hash utilities
│   │
│   └── src/main/resources/
│       ├── application.properties
|       └── application-local.properties
|
│
├── frontend/
│   └── src/
│       ├── components/      # Shared UI components
│       ├── lib/             # API, auth, and Cardano helpers
│       └── pages/            # Campaign, collection, tracking,
│                            # dashboard, and finance views
│
├── contracts/
│   ├── cardano/             # Aiken validator source
│   └── midnight/            # Compact source and generated artifacts
│
├── docs/                    # Architecture and workflow documentation
│
└── README.md
```

---

## ✅ 16. Build and Validation

### Backend

```powershell
cd backend
mvn test
```

### Frontend

```powershell
cd frontend
npm run lint
npm run build
```

### Cardano Contract — Aiken

```powershell
cd contracts/cardano
aiken check
aiken build
```

### Midnight Contract — Compact

```bash
cd contracts/midnight
compact compile --skip-zk unifundtrace.compact managed/unifundtrace
```

**Testing Status:**

There are currently no automated backend test classes in the repository. The recommended validation is the end-to-end judge workflow above, followed by frontend lint/build and contract checks.

---

## 🌱 17. Viability and Sustainability

UniFundTrace is designed to be practical and sustainable for university fundraising.

- **Low-Friction Adoption:** Donors and volunteers do not need cryptocurrency or wallets.
- **Cost-Conscious:** Donations are batched instead of being written individually on-chain.
- **Non-Custodial:** The system records financial evidence without holding donated money.
- **Incremental Rollout:** A university can pilot the system with one or two clubs before wider adoption.
- **Operational Fit:** Finance reports use the same campaign, donation, batch, and expense records maintained by staff.
- **Future Growth:** Aiken and Midnight can be deployed and integrated after contract audits, wallet identity design, and testnet validation.
- **Real-World Requirements:** Adoption requires staff authorization, cash-counting procedures, bank reconciliation, evidence retention, monitoring, and a university governance process.

---

## ⚠️ 18. Limitations

The current prototype has the following limitations that must be addressed before real-world deployment:

- **Physical Cash Verification:** Blockchain metadata proves that a hash was recorded at a particular time. It does not prove physical cash custody or delivery.
- **Smart Contract Deployment:** The Aiken and Midnight contracts are not deployed or called by the application.
- **Privacy Implementation:** The current Midnight integration is not a zero-knowledge proof in the running application.
- **University Identity Verification:** Wallet addresses are not tied to verified university identities.
- **Bill Storage:** Uploaded bills are stored in a local `uploads/` directory, not durable object storage.
- **Financial Reconciliation:** Bank reconciliation is not implemented.
- **Audit Logging:** An immutable audit log is not implemented.
- **Rate Limiting:** API rate limiting is not implemented.
- **Donation Code Privacy:** Anyone with a tracking code can view that donation's public tracking information.
- **Production Readiness:** The application is a hackathon prototype and should not be used to custody real funds without a production security and operational review.

---

## 🔐 19. Security Notes

Follow these security practices when configuring or deploying UniFundTrace:

- Never commit database passwords, JWT secrets, Officer access codes, wallet recovery phrases, or private keys.
- Replace demo credentials and development secrets before deployment.
- Use HTTPS and a restrictive CORS allow-list in production.
- Keep donor names, phone numbers, medical information, and bill documents off-chain.
- Add authentication rate limiting, audit logging, secure file storage, backups, monitoring, and key rotation before production use.
- Use Cardano Preprod and Midnight test networks only for development.

---

## 📄 20. License

This project is licensed under the **Apache License, Version 2.0**.

See the [LICENSE](LICENSE) file for more information.

---

<div align="center">

**Built with ❤️ by Team Zentrox**

*UniHack 2026 — Blockchain for Real-World Adoption*

**UniFundTrace — Making Every Contribution Accountable.**

</div>
