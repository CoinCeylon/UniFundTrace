# UniFundTrace

**A transparent donation tracking and accountability system for university fundraising.**
Built by **Team Zentrox** for **UniHack 2026**, Blockchain for Real-World Adoption.

**Demo video:** https://youtu.be/REPLACE-WITH-YOUR-UNLISTED-VIDEO-LINK

---

## 1. Overview

### Problem

When Sri Lankan university clubs collect physical cash for medical help, disaster relief, or community projects, donors often hesitate:

- "Will this cash reach the intended cause?"
- "How was it spent, and can I check without exposing my personal details?"

Donors usually get no durable receipt. Cash passes through several hands before the treasurer. Approvals and bills are handled informally, outside one auditable record.

### Solution

UniFundTrace connects cash collection to an auditable record:

1. **Campaign approval:** a university officer approves a campaign. The approval hash is written to Cardano Preprod.
2. **Cash receipts:** a volunteer records a cash donation and gets a tracking code (`UFT-XXXXXXXX`) and a QR code. Donor contact details stay in the application database.
3. **Cash handover:** the treasurer verifies unbatched donations as a batch. The batch hash is written to Cardano Preprod.
4. **Expenses:** the treasurer submits an expense, with an optional bill upload. The officer approves it, and the expense hash is written to Cardano Preprod.
5. **Public tracking:** a donor enters their code or opens the QR link. They see their contribution, the campaign progress, the cash handover proof, and approved expenses. Other donors are never shown.

---

## 2. Key Features

- **Role-based workflows** for Volunteer, Treasurer, and University Officer.
- **Campaign discovery** with target, collected amount, and spending progress.
- **Cash receipts** with tracking codes, QR codes, and SMS or WhatsApp sharing links.
- **Cash batch verification** that anchors a batch hash on Cardano Preprod.
- **Expense approval** with bill upload and a SHA-256 bill hash.
- **Finance page** for staff: total collected, verified cash, approved and pending spending, collector totals, incomes, and outgoings with reasons.
- **Public donor tracking** with a confirmation step and proof links, without exposing donor names of other donors.
- **Security:** BCrypt password hashing, JWT authentication, an officer access code for officer registration, and CORS allow-listing.

---

## 3. Target Audience

- **University clubs and societies** that run transparent fundraising drives.
- **Shopkeepers and public donors** who want proof of where their cash went.
- **University administration and faculty advisors** who supervise club funds without manual paperwork.

| Role | Main actions |
|---|---|
| Volunteer | Records cash donations, generates tracking codes and QR receipts |
| Treasurer | Verifies cash batches on Cardano, submits expenses with bills |
| University Officer | Approves campaigns and expenses on Cardano, views the finance report |
| Public donor | Tracks a donation with the code or QR link, confirms it, views approved spending |

---

## 4. Technical Overview

```text
React 19 + TypeScript + Vite + Tailwind CSS
  |  HTTP / JSON + JWT                 |  Mesh SDK (browser)
  v                                    v
Spring Boot 3.2.5 (Java 17+)        Lace wallet (Cardano Preprod)
  |  Spring Data JPA                    |  Transaction metadata, label 674
  v                                    v
MySQL 8                             Cardano Preprod testnet
```

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, `qrcode.react` |
| Cardano client | `@meshsdk/core`, `@meshsdk/react`, Lace wallet on Preprod |
| Backend | Spring Boot 3.2.5, Spring Security, Spring Data JPA, JJWT |
| Database | MySQL 8 |
| Blockchain | Cardano Preprod, CIP-20 style metadata under label `674` |

### What is on Cardano today

Three kinds of record are written to Cardano Preprod as transaction metadata (label `674`), signed by the user's Lace wallet:

| Record | Who signs | Hash written |
|---|---|---|
| Campaign approval | Officer | SHA-256 of campaign id, title, club, target |
| Cash batch | Treasurer | `batchHash`, computed from the batch's donation records |
| Expense approval | Officer | `billHash`, computed from the expense details |

Only hashes are written. Donor names, phone numbers, and bill files stay off-chain. The backend stores each transaction hash, and the public tracking page links to Cardanoscan.

### Smart contracts: source only, not yet used by the app

- `contracts/cardano/` contains an Aiken validator design that would require matching treasurer and officer signatures. It is **not deployed** and the web app **does not call it**.
- `contracts/midnight/` contains a planned Midnight Compact contract for private donor proofs. It is **not compiled, not deployed, and not connected** to the app. The donor privacy in the current version comes from keeping personal data off-chain and anchoring only hashes.

The working blockchain integration is the metadata anchoring described above.

---

## 5. Viability and Sustainability

- **No crypto needed for donors or volunteers.** Only treasurers and officers sign transactions, and only for batch and approval events.
- **Batching keeps costs low.** Individual donations are not written on-chain one by one.
- **Non-custodial.** UniFundTrace does not hold money. It is a record-keeping layer beside the club's existing bank account.
- **Pilot path.** It can start with one or two clubs at one university, then expand.
- **Real-world use** still needs defined cash custody rules, staff identity checks, bank reconciliation, and an official university process. See Limitations.

---

## 6. Setup Instructions

### Prerequisites

- Java 17 or newer (tested with Java 21)
- Maven 3.9+
- MySQL 8
- Node.js 20+ and npm
- Lace browser wallet, set to **Preprod**, with test ADA from the [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet)

### Step 1: Clone

```powershell
git clone https://github.com/CoinCeylon/UniFundTrace.git
cd UniFundTrace
```

### Step 2: Create the database

Start MySQL, then create an empty database:

```sql
CREATE DATABASE unifundtrace;
```

### Step 3: Backend configuration

Create `backend/src/main/resources/application-local.properties`. This file is git-ignored. Fill in your own values:

```properties
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
app.jwt.secret=A_LONG_RANDOM_STRING_OF_AT_LEAST_32_CHARACTERS
app.officer-code=CHOOSE-A-PRIVATE-OFFICER-CODE
app.seed=true
```

- `app.seed=true` creates the demo accounts and sample data on first start. Set it to `false` after the first run if you want an empty database.
- `app.officer-code` is needed to register a new Officer account.

### Step 4: Start the backend

```powershell
cd backend
mvn spring-boot:run
```

Check it is running: open `http://localhost:8080/api/campaigns` in a browser. It should show a JSON list, which is `[]` if seeding is off.

### Step 5: Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Step 6: Set up the Lace wallet

1. Install the Lace browser extension and create a wallet. Write down the recovery phrase and keep it private.
2. Switch the network to **Preprod** (Settings → Network).
3. Copy an address that starts with `addr_test1` and request test ADA from the [Cardano Testnet Faucet](https://docs.cardano.org/cardano-testnets/tools/faucet). Select **Preprod**.
4. Wait a few minutes, then confirm the balance in Lace.
5. In the app, open the Dashboard and click **Connect wallet**, then choose Lace and authorize `localhost:5173`.

### Optional: a public URL for QR codes on a phone

QR codes and share links use `VITE_PUBLIC_URL` when it is set. For a phone on the same Wi-Fi, create `frontend/.env.local`:

```text
VITE_PUBLIC_URL=http://YOUR-COMPUTER-LAN-IP:5173
VITE_API_URL=http://YOUR-COMPUTER-LAN-IP:8080/api
```

Start Vite with `npm run dev -- --host`, then restart it after changing these values.

---

## 7. Demo Accounts

Available when `app.seed=true`. The password for all three is `demo123`.

| Role | Email |
|---|---|
| University Officer | `officer@demo.lk` |
| Club Treasurer | `treasurer@demo.lk` |
| Volunteer | `volunteer@demo.lk` |

The demo data includes:

- **Medical help for Ravi**: approved, Rs. 25,000 collected, one verified batch of Rs. 15,000, one approved expense of Rs. 4,000, and one pending expense of Rs. 2,500.
- **Books for a village school**: pending officer approval.

These accounts are for the hackathon demo only. Do not use them in any real deployment.

---

## 8. Testing Guide for Judges

Use the seeded accounts. Connect Lace on Preprod first (Step 6).

1. **Officer approves a campaign.** Sign in as the Officer → Dashboard → under "Books for a village school", click **Approve and record on Cardano** → sign in Lace. An approval proof link appears.
2. **Volunteer records a donation.** Sign in as the Volunteer → **Record cash** → choose a campaign, enter a donor name and amount → **Confirm & generate code**. Note the `UFT-` code.
3. **Donor tracks the donation.** Open `http://localhost:5173/track/YOUR-CODE`. The page shows the contribution, the campaign progress, and the handover status. Donor names of other donors are not shown.
4. **Treasurer verifies the cash batch.** Sign in as the Treasurer → Dashboard → **Verify cash and record on Cardano** → sign in Lace. The donation's tracking page now shows the handover proof.
5. **Treasurer submits an expense, Officer approves it.** Treasurer → Dashboard → **Add expense** (optionally attach a JPG, PNG, or PDF bill). Officer → Dashboard → **Approve and record on Cardano** for that expense → sign in Lace.
6. **Finance report.** Sign in as the Officer → **Finance**. Check the totals, collectors, incomes, and outgoings.

Each Cardano proof link opens the transaction on Cardanoscan Preprod, in the metadata under label `674`.

---

## 9. Project Structure

```text
UniFundTrace/
├── backend/            Spring Boot API (controllers, entities, security, demo seeder)
├── frontend/           React app (pages, shared UI, Cardano and API helpers)
├── contracts/
│   ├── cardano/        Aiken validator design (source only)
│   └── midnight/       Midnight Compact design (source only)
├── docs/               Architecture and user-flow notes
└── README.md
```

---

## 10. Limitations

- Blockchain records prove that a record existed in a given form at a given time. They do not prove that physical cash changed hands. Cash handover still depends on the treasurer and institutional controls.
- The Aiken and Midnight contracts are not deployed and not called by the app. Privacy currently relies on off-chain storage and hashes.
- Wallet linking is not tied to a verified university identity.
- Bill files are stored on the local server, not in immutable or backed-up storage.
- There is no bank reconciliation, audit log, or rate limiting. These are needed before real use.
- Donation codes are private receipt identifiers. Anyone with a code can view that donation's public details, so do not post codes publicly.

---

## 11. Security Notes

- Keep `application-local.properties`, wallet recovery phrases, and private keys out of Git.
- Replace the demo passwords and the officer code before any real use.
- Use HTTPS and strong secrets in any deployed environment.
- Keep donor names and phone numbers off-chain.

---

## 12. License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE).