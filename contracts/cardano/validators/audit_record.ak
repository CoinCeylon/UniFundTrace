use aiken/collection/list
use aiken/crypto.{VerificationKeyHash}
use cardano/transaction.{OutputReference, Transaction}

pub type AuditDatum {
  campaign_id: ByteArray,
  record_id: ByteArray,
  record_hash: ByteArray,
  treasurer: VerificationKeyHash,
  officer: VerificationKeyHash,
}

pub type AuditAction {
  Approve { record_hash: ByteArray }
}

fn valid_approval(
  datum: AuditDatum,
  submitted_hash: ByteArray,
  signatories: List<VerificationKeyHash>,
) -> Bool {
  datum.treasurer != datum.officer && submitted_hash == datum.record_hash && list.has(
    signatories,
    datum.treasurer,
  ) && list.has(signatories, datum.officer)
}

validator audit_record {
  spend(
    datum: Option<AuditDatum>,
    redeemer: AuditAction,
    _: OutputReference,
    transaction: Transaction,
  ) {
    expect Some(audit) = datum
    let Approve { record_hash } = redeemer

    valid_approval(audit, record_hash, transaction.extra_signatories)
  }

  else(_) {
    fail
  }
}

test requires_both_distinct_approvers() {
  let audit = AuditDatum {
    campaign_id: #"01",
    record_id: #"02",
    record_hash: #"03",
    treasurer: #"a1",
    officer: #"b2",
  }

  valid_approval(audit, #"03", [#"a1", #"b2"])
}

test rejects_a_single_approver() {
  let audit = AuditDatum {
    campaign_id: #"01",
    record_id: #"02",
    record_hash: #"03",
    treasurer: #"a1",
    officer: #"b2",
  }

  !valid_approval(audit, #"03", [#"a1"])
}

test rejects_a_different_record_hash() {
  let audit = AuditDatum {
    campaign_id: #"01",
    record_id: #"02",
    record_hash: #"03",
    treasurer: #"a1",
    officer: #"b2",
  }

  !valid_approval(audit, #"ff", [#"a1", #"b2"])
}

test rejects_one_key_used_for_both_roles() {
  let audit = AuditDatum {
    campaign_id: #"01",
    record_id: #"02",
    record_hash: #"03",
    treasurer: #"a1",
    officer: #"a1",
  }

  !valid_approval(audit, #"03", [#"a1"])
}
