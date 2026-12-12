# UniFundTrace User Flows

## 1. Campaign Discovery

1. A visitor opens the campaigns page.
2. The frontend requests approved campaigns.
3. The campaign card shows title, club, purpose, target amount, collected amount,
   and progress.
4. A volunteer or treasurer can continue to donation collection.
5. A visitor or donor can open public tracking.

Campaign records start as `PENDING` and become `APPROVED` when an officer
approves them.

## 2. Account Registration and Login

1. The user chooses volunteer, treasurer, or officer registration.
2. Officers must enter the configured university officer access code.
3. The backend validates the request and rejects duplicate emails.
4. The password is hashed with BCrypt.
5. Login issues a JWT and user profile.
6. The frontend stores the token and profile in local storage.

## 3. Record a Cash Donation

**Actors:** Volunteer or treasurer

1. The collector chooses an approved campaign.
2. The collector enters the donor name, optional phone number, and amount.
3. The backend verifies that the campaign is approved.
4. The backend creates a code in the format `UFT-XXXXXXXX`.
5. The backend creates a SHA-256 commitment from campaign, code, amount, and
   donor name.
6. The collected amount is added to the campaign total.
7. The frontend displays the tracking code, QR code, privacy commitment, and
   sharing options.

The donor can receive the tracking link through WhatsApp or SMS, or the
collector can copy the code or message.

## 4. Create a Collection Batch

**Actor:** Treasurer

1. The treasurer selects a campaign.
2. The backend collects every donation that has no batch.
3. The batch total is the sum of those donations.
4. The backend creates a batch hash from campaign ID, total amount, and donation
   commitments.
5. The batch is saved and every included donation is linked to it.
6. The treasurer anchors the batch hash in a Cardano Preprod transaction.
7. The frontend sends the transaction hash to the backend.

A batch should only be created after the treasurer independently counts and
verifies the associated physical cash.

## 5. Submit an Expense

**Actor:** Treasurer

1. The treasurer chooses a campaign.
2. The treasurer enters amount and description and optionally provides a bill
   URL or bill hash.
3. The backend creates or validates the bill hash.
4. The expense remains unapproved until an officer reviews it.
5. The expense does not reduce campaign spending until approval.

## 6. Approve an Expense

**Actor:** University officer

1. The officer reviews the expense, amount, description, and bill evidence.
2. The officer approves the expense.
3. The backend records the officer and approval timestamp.
4. The approved amount is added to the campaign's spent amount.
5. If a Cardano transaction was submitted, its hash is linked to the expense.
6. The expense becomes visible to public tracking users.

## 7. Track a Donation

**Actor:** Donor

1. The donor opens a QR URL or enters `UFT-XXXXXXXX`.
2. The backend finds the matching donation.
3. The donor can see:
   - Their contribution amount
   - Campaign title and purpose
   - Collected and spent campaign totals
   - Privacy commitment
   - Batch Cardano proof, if available
   - Campaign approval proof, if available
   - Approved expenses
4. The donor can confirm that they gave the donation.
5. The system does not display other donors or their contact details.

## 8. End-to-End Demo Flow

The fastest demonstration is:

1. Register or seed officer, treasurer, and volunteer accounts.
2. Sign in as an officer and approve a campaign.
3. Sign in as a volunteer and record a cash donation.
4. Share or copy the generated tracking code.
5. Sign in as a treasurer and create a batch.
6. Submit a Cardano batch proof and attach the transaction hash.
7. Submit an expense and have the officer approve it.
8. Open the public tracking page with the generated code.
9. Confirm the donation and review approved spending.

## Status and Error Rules

- Donations can only be recorded for approved campaigns.
- Only pending campaigns can be edited.
- Only treasurers can create batches.
- A batch cannot be created unless unbatched donations exist.
- A batch transaction hash cannot be attached twice.
- Only officers can approve campaigns and expenses.
- An expense cannot be approved twice.
