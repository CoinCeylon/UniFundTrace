# Cardano audit validator

This Aiken Plutus V3 validator makes each audit-record approval a two-party
action. An audit UTxO carries a campaign ID, record ID, record hash, and the
treasurer/officer verification-key hashes. Spending it with `Approve` requires
the redeemer's hash to match the datum and both distinct keys to sign.

The validator does not custody donations or prove that cash exists. It protects
the approval of a hash that refers to off-chain evidence. Donor and medical
information must remain off-chain.

## Check and build

Install Aiken v1.1.24, then run from this directory:

```powershell
aiken check
aiken build
```

`aiken check` runs the authorization tests in `validators/audit_record.ak`.
`aiken build` emits `plutus.json` for deployment/integration.

The current web application still writes record hashes to Cardano Preprod
transaction metadata; it does not yet create or spend this validator's UTxOs.
