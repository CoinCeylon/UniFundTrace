
import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { CardanoWallet, useWallet } from '@meshsdk/react'

import {
  api,
  errMsg,
  explorer,
  rs,
  type Batch,
  type Campaign,
  type Donation,
  type Expense
} from '../lib/api'

import { useAuth } from '../lib/auth'
import { anchorHash, sha256Bytes, sha256Hex } from '../lib/cardano'
import { Btn, Card, Field, Msg, Page, Progress } from '../components/ui'

// Officer account information
type OfficerUser = {
  id: number
  name: string
  email: string
  role: 'VOLUNTEER' | 'TREASURER'
  clubName?: string
  accountStatus: 'PENDING' | 'APPROVED' | 'REJECTED' | 'DISABLED'
}

type AccountAction = 'approve' | 'reject' | 'disable' | 'reactivate'

export default function Dashboard() {
  const { user } = useAuth()
  const { connected, wallet } = useWallet()

  // Campaign states
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [sel, setSel] = useState<number | null>(null)
  const [donations, setDonations] = useState<Donation[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])

  const [nc, setNc] = useState({
    title: '',
    purpose: '',
    clubName: user?.clubName ?? '',
    targetAmount: ''
  })

  const [editId, setEditId] = useState<number | null>(null)

  const [ne, setNe] = useState({
    amount: '',
    description: ''
  })

  const [bill, setBill] = useState<File | null>(null)

  // General states
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  // Officer account management states
  const [pendingUsers, setPendingUsers] = useState<OfficerUser[]>([])
  const [allUsers, setAllUsers] = useState<OfficerUser[]>([])

  // Load campaigns
  const refresh = useCallback(async () => {
    const { data } = await api.get<Campaign[]>('/campaigns')

    const safeCampaigns = Array.isArray(data) ? data : []

    setCampaigns(safeCampaigns)

    setSel((s) =>
      s ?? safeCampaigns.find(
        (c) => c.status === 'APPROVED'
      )?.id ?? null
    )
  }, [])

  // Load selected campaign information
  const loadSel = useCallback(async (id: number) => {
    const [d, x] = await Promise.all([
      api.get<Donation[]>(`/donations/campaign/${id}`),
      api.get<Expense[]>(`/expenses/campaign/${id}`)
    ])

    setDonations(Array.isArray(d.data) ? d.data : [])
    setExpenses(Array.isArray(x.data) ? x.data : [])
  }, [])

  // Load Officer account information
  const loadUsers = useCallback(async () => {
    if (user?.role !== 'OFFICER') return

    const [pendingResponse, allResponse] = await Promise.all([
      api.get<OfficerUser[]>('/officer/users/pending'),
      api.get<OfficerUser[]>('/officer/users')
    ])

    setPendingUsers(
      Array.isArray(pendingResponse.data)
        ? pendingResponse.data
        : []
    )

    setAllUsers(
      Array.isArray(allResponse.data)
        ? allResponse.data
        : []
    )
  }, [user?.role])

  // Manage user accounts
  async function manageUser(userId: number, action: AccountAction) {
    setBusy(true)
    setMsg('')

    try {
      await api.patch(`/officer/users/${userId}/${action}`)

      await loadUsers()

      const messages: Record<AccountAction, string> = {
        approve: 'Account approved successfully.',
        reject: 'Registration request rejected.',
        disable: 'Account disabled successfully.',
        reactivate: 'Account reactivated successfully.'
      }

      setMsg(messages[action])
    } catch (error) {
      setMsg(errMsg(error))
    } finally {
      setBusy(false)
    }
  }

  // Initial campaign loading
  useEffect(() => {
    refresh().catch((e) => setMsg(errMsg(e)))
  }, [refresh])

  // Load selected campaign data
  useEffect(() => {
    if (sel) {
      loadSel(sel).catch((e) => setMsg(errMsg(e)))
    }
  }, [sel, loadSel])

  // Load accounts for Officer
  useEffect(() => {
    if (user?.role === 'OFFICER') {
      loadUsers().catch((e) => setMsg(errMsg(e)))
    }
  }, [user?.role, loadUsers])

  // Redirect users
  if (!user) return <Navigate to="/login" replace />

  if (user.role === 'VOLUNTEER') {
    return <Navigate to="/collect" replace />
  }

  const officer = user.role === 'OFFICER'

  const pending = campaigns.filter(
    (c) => c.status === 'PENDING'
  )

  const approved = campaigns.filter(
    (c) => c.status === 'APPROVED'
  )

  const current = campaigns.find((c) => c.id === sel)

  const unbatched = donations.filter(
    (d) => d.batchId == null
  )

  const unbatchedTotal = unbatched.reduce(
    (s, d) => s + Number(d.amount),
    0
  )

  // Cardano wallet requirement
  function needWallet() {
    if (!connected) {
      throw new Error(
        'Connect your Cardano wallet first (Lace on Preprod).'
      )
    }
  }

  // Common action handler
  async function run(done: string, fn: () => Promise<void>) {
    setBusy(true)
    setMsg('')

    try {
      await fn()

      setMsg(done)

      await refresh()

      if (sel) {
        await loadSel(sel)
      }
    } catch (e) {
      setMsg(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  // Create or update campaign
  const createCampaign = () => run(
    editId
      ? 'Pending campaign updated.'
      : 'Campaign sent for officer approval.',
    async () => {
      const payload = {
        ...nc,
        targetAmount: Number(nc.targetAmount)
      }

      if (editId) {
        await api.put(`/campaigns/${editId}`, payload)
        setEditId(null)
      } else {
        await api.post('/campaigns', payload)
      }

      setNc({
        ...nc,
        title: '',
        purpose: '',
        targetAmount: ''
      })
    }
  )

  // Approve campaign using Cardano
  const approveCampaign = (c: Campaign) => run(
    'Campaign approved and recorded on Cardano.',
    async () => {
      needWallet()

      const tx = await anchorHash(
        wallet,
        `CAMPAIGN:${c.id}`,
        await sha256Hex(
          `${c.id}|${c.title}|${c.clubName}|${c.targetAmount}`
        )
      )

      await api.patch(`/campaigns/${c.id}/approve`, {
        approvalTxHash: tx
      })
    }
  )

  // Verify cash batch
  const closeBatch = () => run(
    'Cash batch verified and recorded on Cardano.',
    async () => {
      needWallet()

      const { data: b } = await api.post<Batch>(
        '/batches',
        { campaignId: sel }
      )

      const tx = await anchorHash(
        wallet,
        `BATCH:${b.id}`,
        b.batchHash
      )

      await api.patch(`/batches/${b.id}/tx`, {
        cardanoTxHash: tx
      })
    }
  )

  // Submit expense
  const addExpense = () => run(
    'Expense sent for officer approval.',
    async () => {
      let billUrl: string | null = null
      let billHash: string | null = null

      if (bill) {
        const formData = new FormData()
        formData.append('file', bill)

        const { data } = await api.post<{ url: string }>(
          '/files',
          formData
        )

        billUrl = data.url
        billHash = await sha256Bytes(
          await bill.arrayBuffer()
        )
      }

      await api.post('/expenses', {
        campaignId: sel,
        amount: Number(ne.amount),
        description: ne.description,
        billUrl,
        billHash
      })

      setNe({
        amount: '',
        description: ''
      })

      setBill(null)
    }
  )

  // Approve expense using Cardano
  const approveExpense = (x: Expense) => run(
    'Expense approved and recorded on Cardano.',
    async () => {
      needWallet()

      const tx = await anchorHash(
        wallet,
        `EXPENSE:${x.id}`,
        x.billHash
      )

      await api.patch(`/expenses/${x.id}/approve`, {
        cardanoTxHash: tx
      })
    }
  )

  // Input handlers
  const setC = (k: keyof typeof nc) =>
    (e: ChangeEvent<HTMLInputElement>) =>
      setNc({ ...nc, [k]: e.target.value })

  const setE = (k: keyof typeof ne) =>
    (e: ChangeEvent<HTMLInputElement>) =>
      setNe({ ...ne, [k]: e.target.value })

  return (
    <Page title="Dashboard">

      {/* Dashboard header */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              {officer ? 'University officer' : 'Club treasurer'}
            </p>

            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">
              Welcome, {user.name}
            </h2>

            <p className="mt-1 text-sm leading-5 text-slate-500">
              Manage campaign activity and verify records with a Cardano wallet.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
            PREPROD NETWORK
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <CardanoWallet label="Connect wallet" />
        </div>
      </Card>

      <Msg text={msg} />

      {/* OFFICER ACCOUNT MANAGEMENT */}
      {officer && (
        <Card>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              User administration
            </p>

            <h2 className="text-lg font-bold text-slate-900">
              Account Management
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review registrations and manage Volunteer and Treasurer accounts.
            </p>
          </div>

          {/* Pending requests */}
          <div className="border-b border-slate-200 pb-4">
            <h3 className="font-bold text-slate-900">
              Pending registration requests ({pendingUsers.length})
            </h3>
          </div>

          {pendingUsers.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              No pending registration requests.
            </p>
          )}

          {pendingUsers.map((u) => (
            <div
              key={u.id}
              className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {u.name}
                </p>

                <p className="text-sm text-slate-500">
                  {u.email}
                </p>

                <p className="text-sm text-slate-600">
                  {u.role}
                  {u.clubName ? ` · ${u.clubName}` : ''}
                </p>

                <span className="mt-2 inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                  PENDING
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Btn
                  tone="brand"
                  disabled={busy}
                  onClick={() => manageUser(u.id, 'approve')}
                >
                  Approve
                </Btn>

                <Btn
                  tone="ghost"
                  disabled={busy}
                  onClick={() => manageUser(u.id, 'reject')}
                >
                  Reject
                </Btn>
              </div>
            </div>
          ))}

          {/* All registered users */}
          <div className="border-t border-slate-200 pt-4">
            <h3 className="font-bold text-slate-900">
              All registered users ({allUsers.length})
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Manage existing Volunteer and Treasurer accounts.
            </p>
          </div>

          {allUsers.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              No registered users found.
            </p>
          )}

          {allUsers.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {u.name}
                </p>

                <p className="text-sm text-slate-500">
                  {u.email}
                </p>

                <p className="text-xs text-slate-500">
                  {u.role} · {u.clubName || 'No club'} · {u.accountStatus}
                </p>
              </div>

              <div>
                {u.accountStatus === 'APPROVED' && (
                  <Btn
                    tone="ghost"
                    disabled={busy}
                    onClick={() => manageUser(u.id, 'disable')}
                  >
                    Disable
                  </Btn>
                )}

                {u.accountStatus === 'DISABLED' && (
                  <Btn
                    tone="brand"
                    disabled={busy}
                    onClick={() => manageUser(u.id, 'reactivate')}
                  >
                    Reactivate
                  </Btn>
                )}
              </div>
            </div>
          ))}
        </Card>
      )}

      {/* OFFICER CAMPAIGN APPROVAL */}
      {officer && (
        <Card>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Review queue
            </p>

            <h2 className="text-lg font-bold text-slate-900">
              Campaigns waiting for approval
            </h2>
          </div>

          {pending.length === 0 && (
            <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              All caught up. There are no campaigns awaiting approval.
            </p>
          )}

          {pending.map((c) => (
            <div
              key={c.id}
              className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              {editId === c.id ? (
                <div className="space-y-3">
                  <Field
                    label="Title"
                    value={nc.title}
                    onChange={setC('title')}
                  />

                  <Field
                    label="Purpose"
                    value={nc.purpose}
                    onChange={setC('purpose')}
                  />

                  <Field
                    label="Club name"
                    value={nc.clubName}
                    onChange={setC('clubName')}
                  />

                  <Field
                    label="Target amount (Rs.)"
                    inputMode="numeric"
                    value={nc.targetAmount}
                    onChange={setC('targetAmount')}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <Btn
                      tone="ghost"
                      disabled={busy}
                      onClick={() => setEditId(null)}
                    >
                      Cancel
                    </Btn>

                    <Btn
                      tone="brand"
                      disabled={
                        busy ||
                        !nc.title ||
                        !nc.purpose ||
                        !nc.clubName ||
                        !(Number(nc.targetAmount) > 0)
                      }
                      onClick={createCampaign}
                    >
                      Save changes
                    </Btn>
                  </div>
                </div>
              ) : (
                <>
                  <div>
                    <p className="font-semibold text-slate-900">
                      {c.title}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {c.clubName} · target {rs(c.targetAmount)}
                    </p>
                  </div>

                  <p className="text-sm leading-6 text-slate-600">
                    {c.purpose}
                  </p>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <Btn
                      tone="ghost"
                      disabled={busy}
                      onClick={() => {
                        setEditId(c.id)
                        setNc({
                          title: c.title,
                          purpose: c.purpose,
                          clubName: c.clubName,
                          targetAmount: String(c.targetAmount)
                        })
                      }}
                    >
                      Edit
                    </Btn>

                    <Btn
                      tone="brand"
                      disabled={busy}
                      onClick={() => approveCampaign(c)}
                    >
                      Approve and record on Cardano
                    </Btn>
                  </div>
                </>
              )}
            </div>
          ))}
        </Card>
      )}

      {/* TREASURER CAMPAIGN SETUP */}
      {!officer && (
        <Card>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
              Campaign setup
            </p>

            <h2 className="text-lg font-bold text-slate-900">
              {editId ? 'Edit pending campaign' : 'Create a new campaign'}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Campaigns are reviewed by a university officer before becoming public.
            </p>
          </div>

          <Field
            label="Title"
            value={nc.title}
            onChange={setC('title')}
          />

          <Field
            label="Purpose"
            value={nc.purpose}
            onChange={setC('purpose')}
          />

          <Field
            label="Club name"
            value={nc.clubName}
            onChange={setC('clubName')}
          />

          <Field
            label="Target amount (Rs.)"
            inputMode="numeric"
            value={nc.targetAmount}
            onChange={setC('targetAmount')}
          />

          <Btn
            disabled={
              busy ||
              !nc.title ||
              !nc.purpose ||
              !nc.clubName ||
              !(Number(nc.targetAmount) > 0)
            }
            onClick={createCampaign}
          >
            Send for approval
          </Btn>
        </Card>
      )}

      {/* APPROVED CAMPAIGN SELECTOR */}
      <label className="block text-sm font-semibold">
        Approved campaign

        <select
          value={sel ?? ''}
          onChange={(e) => setSel(Number(e.target.value))}
          className="mt-1.5 block h-13 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal text-slate-900 shadow-sm focus:border-brand focus:ring-4 focus:ring-blue-100 focus:outline-none"
        >
          {approved.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </label>

      {/* SELECTED CAMPAIGN DETAILS */}
      {current && (
        <>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                  Approved campaign
                </p>

                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {current.title}
                </h2>
              </div>

              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                ACTIVE
              </span>
            </div>

            <Progress c={current} />

            <p className="text-sm text-slate-500">
              Spent {rs(current.spentAmount)}
            </p>

            {current.approvalTxHash && (
              <a
                className="text-sm font-semibold text-brand underline"
                href={explorer(current.approvalTxHash)}
                target="_blank"
                rel="noreferrer"
              >
                Approval proof
              </a>
            )}
          </Card>

          {/* CASH VERIFICATION */}
          {!officer && (
            <Card>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Verification
                </p>

                <h2 className="text-lg font-bold text-slate-900">
                  Cash handover
                </h2>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-2xl font-bold tracking-tight text-slate-900">
                  {rs(unbatchedTotal)}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {unbatched.length} donations not yet verified
                </p>
              </div>

              <Btn
                disabled={busy || unbatched.length === 0}
                onClick={closeBatch}
              >
                Verify cash and record on Cardano
              </Btn>
            </Card>
          )}

          {/* EXPENSE SUBMISSION */}
          {!officer && (
            <Card>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                  Spending
                </p>

                <h2 className="text-lg font-bold text-slate-900">
                  Submit an expense
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Expenses are sent to a university officer for approval.
                </p>
              </div>

              <Field
                label="What was bought"
                value={ne.description}
                onChange={setE('description')}
              />

              <Field
                label="Amount (Rs.)"
                inputMode="numeric"
                value={ne.amount}
                onChange={setE('amount')}
              />

              <label className="block text-sm font-semibold">
                Bill (JPG, PNG or PDF, optional)

                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => setBill(e.target.files?.[0] ?? null)}
                  className="mt-1.5 block w-full text-sm"
                />
              </label>

              <Btn
                disabled={
                  busy ||
                  !ne.description ||
                  !(Number(ne.amount) > 0)
                }
                onClick={addExpense}
              >
                Send for approval
              </Btn>
            </Card>
          )}

          {/* EXPENSE ACTIVITY */}
          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">
                Activity
              </p>

              <h2 className="text-lg font-bold text-slate-900">
                Expenses
              </h2>
            </div>

            {expenses.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                No expenses have been submitted for this campaign.
              </p>
            )}

            {expenses.map((x) => (
              <div
                key={x.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-sm"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-medium text-slate-800">
                    {x.description}
                  </span>

                  <span className="font-semibold tabular-nums text-slate-900">
                    {rs(x.amount)}
                  </span>
                </div>

                {x.approved ? (
                  <p className="text-action">
                    Approved
                    {x.cardanoTxHash && (
                      <>
                        {' '}
                        <a
                          className="font-semibold underline"
                          href={explorer(x.cardanoTxHash)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          proof
                        </a>
                      </>
                    )}
                  </p>
                ) : officer ? (
                  <Btn
                    tone="brand"
                    disabled={busy}
                    onClick={() => approveExpense(x)}
                  >
                    Approve and record on Cardano
                  </Btn>
                ) : (
                  <p className="text-slate-700">
                    Waiting for officer approval.
                  </p>
                )}
              </div>
            ))}
          </Card>
        </>
      )}

    </Page>
  )
}
