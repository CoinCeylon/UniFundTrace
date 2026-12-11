import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { CardanoWallet, useWallet } from '@meshsdk/react'
import { api, errMsg, explorer, rs, type Batch, type Campaign, type Donation, type Expense } from '../lib/api'
import { useAuth } from '../lib/auth'
import { anchorHash, sha256Bytes, sha256Hex } from '../lib/cardano'
import { Btn, Card, Field, Msg, Page } from '../components/ui'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const { connected, wallet } = useWallet()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [sel, setSel] = useState<number | null>(null)
  const [donations, setDonations] = useState<Donation[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [nc, setNc] = useState({ title: '', purpose: '', clubName: user?.clubName ?? '', targetAmount: '' })
  const [ne, setNe] = useState({ amount: '', description: '' })
  const [bill, setBill] = useState<File | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    const { data } = await api.get<Campaign[]>('/campaigns')
    setCampaigns(data)
    setSel((s) => s ?? data.find((c) => c.status === 'APPROVED')?.id ?? null)
  }, [])
  const loadSel = useCallback(async (id: number) => {
    const [d, x] = await Promise.all([
      api.get<Donation[]>(`/donations/campaign/${id}`),
      api.get<Expense[]>(`/expenses/campaign/${id}`),
    ])
    setDonations(d.data)
    setExpenses(x.data)
  }, [])

  useEffect(() => { refresh().catch((e) => setMsg(errMsg(e))) }, [refresh])
  useEffect(() => { if (sel) loadSel(sel).catch((e) => setMsg(errMsg(e))) }, [sel, loadSel])

  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'VOLUNTEER') return <Navigate to="/collect" replace />

  const officer = user.role === 'OFFICER'
  const pending = campaigns.filter((c) => c.status === 'PENDING')
  const approved = campaigns.filter((c) => c.status === 'APPROVED')
  const current = campaigns.find((c) => c.id === sel)
  const unbatched = donations.filter((d) => d.batchId == null)
  const unbatchedTotal = unbatched.reduce((s, d) => s + Number(d.amount), 0)

  function needWallet() {
    if (!connected) throw new Error('Connect your Cardano wallet first (Lace on Preprod).')
  }
  async function run(done: string, fn: () => Promise<void>) {
    setBusy(true)
    setMsg('')
    try {
      await fn()
      setMsg(done)
      await refresh()
      if (sel) await loadSel(sel)
    } catch (e) {
      setMsg(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const createCampaign = () => run('Campaign sent for officer approval.', async () => {
    await api.post('/campaigns', { ...nc, targetAmount: Number(nc.targetAmount) })
    setNc({ ...nc, title: '', purpose: '', targetAmount: '' })
  })
  const approveCampaign = (c: Campaign) => run('Campaign approved and recorded on Cardano.', async () => {
    needWallet()
    const tx = await anchorHash(wallet, `CAMPAIGN:${c.id}`, await sha256Hex(`${c.id}|${c.title}|${c.clubName}|${c.targetAmount}`))
    await api.patch(`/campaigns/${c.id}/approve`, { approvalTxHash: tx })
  })
  const closeBatch = () => run('Cash batch verified and recorded on Cardano.', async () => {
    needWallet()
    const { data: b } = await api.post<Batch>('/batches', { campaignId: sel })
    const tx = await anchorHash(wallet, `BATCH:${b.id}`, b.batchHash)
    await api.patch(`/batches/${b.id}/tx`, { cardanoTxHash: tx })
  })
  const addExpense = () => run('Expense sent for officer approval.', async () => {
    let billUrl: string | null = null
    let billHash: string | null = null
    if (bill) {
      const formData = new FormData()
      formData.append('file', bill)
      const { data } = await api.post<{ url: string }>('/files', formData)
      billUrl = data.url
      billHash = await sha256Bytes(await bill.arrayBuffer())
    }
    await api.post('/expenses', {
      campaignId: sel,
      amount: Number(ne.amount),
      description: ne.description,
      billUrl,
      billHash,
    })
    setNe({ amount: '', description: '' })
    setBill(null)
  })
  const approveExpense = (x: Expense) => run('Expense approved and recorded on Cardano.', async () => {
    needWallet()
    const tx = await anchorHash(wallet, `EXPENSE:${x.id}`, x.billHash)
    await api.patch(`/expenses/${x.id}/approve`, { cardanoTxHash: tx })
  })

  const setC = (k: keyof typeof nc) => (e: ChangeEvent<HTMLInputElement>) => setNc({ ...nc, [k]: e.target.value })
  const setE = (k: keyof typeof ne) => (e: ChangeEvent<HTMLInputElement>) => setNe({ ...ne, [k]: e.target.value })

  return (
    <Page title="Dashboard">
      <Card>
        <p className="text-sm">{user.name}, {officer ? 'university officer' : 'club treasurer'}</p>
        <CardanoWallet label="Connect wallet" />
        <button onClick={logout} className="text-sm font-semibold text-brand">Sign out</button>
      </Card>
      <Msg text={msg} />

      {officer && (
        <Card>
          <h2 className="font-bold">Campaigns waiting for approval</h2>
          {pending.length === 0 && <p className="text-sm text-slate-700">Nothing to approve.</p>}
          {pending.map((c) => (
            <div key={c.id} className="space-y-2 border-t border-slate-200 pt-3">
              <p className="font-semibold">{c.title} <span className="font-normal text-slate-700">({c.clubName}, target {rs(c.targetAmount)})</span></p>
              <p className="text-sm">{c.purpose}</p>
              <Btn tone="brand" disabled={busy} onClick={() => approveCampaign(c)}>Approve and record on Cardano</Btn>
            </div>
          ))}
        </Card>
      )}

      {!officer && (
        <Card>
          <h2 className="font-bold">New campaign</h2>
          <Field label="Title" value={nc.title} onChange={setC('title')} />
          <Field label="Purpose" value={nc.purpose} onChange={setC('purpose')} />
          <Field label="Club name" value={nc.clubName} onChange={setC('clubName')} />
          <Field label="Target amount (Rs.)" inputMode="numeric" value={nc.targetAmount} onChange={setC('targetAmount')} />
          <Btn disabled={busy || !nc.title || !nc.purpose || !nc.clubName || !(Number(nc.targetAmount) > 0)} onClick={createCampaign}>Send for approval</Btn>
        </Card>
      )}

      <label className="block text-sm font-semibold">
        Approved campaign
        <select value={sel ?? ''} onChange={(e) => setSel(Number(e.target.value))} className="mt-1.5 block h-13 w-full rounded-xl border-[1.5px] border-slate-400 bg-white px-3 text-base font-normal">
          {approved.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>

      {current && (
        <>
          <Card>
            <h2 className="font-bold">{current.title}</h2>
            <p className="text-sm">Collected {rs(current.collectedAmount)}, spent {rs(current.spentAmount)}</p>
            {current.approvalTxHash && <a className="text-sm font-semibold text-brand underline" href={explorer(current.approvalTxHash)} target="_blank" rel="noreferrer">Approval proof</a>}
          </Card>

          {!officer && (
            <Card>
              <h2 className="font-bold">Cash handover</h2>
              <p className="text-sm">{unbatched.length} donations not yet verified, total {rs(unbatchedTotal)}.</p>
              <Btn disabled={busy || unbatched.length === 0} onClick={closeBatch}>Verify cash and record on Cardano</Btn>
            </Card>
          )}

          {!officer && (
            <Card>
              <h2 className="font-bold">Add expense</h2>
              <Field label="What was bought" value={ne.description} onChange={setE('description')} />
              <Field label="Amount (Rs.)" inputMode="numeric" value={ne.amount} onChange={setE('amount')} />
              <label className="block text-sm font-semibold">
                Bill (JPG, PNG or PDF, optional)
                <input
                  type="file"
                  accept="image/jpeg,image/png,application/pdf"
                  onChange={(e) => setBill(e.target.files?.[0] ?? null)}
                  className="mt-1.5 block w-full text-sm"
                />
              </label>
              <Btn disabled={busy || !ne.description || !(Number(ne.amount) > 0)} onClick={addExpense}>Send for approval</Btn>
            </Card>
          )}

          <Card>
            <h2 className="font-bold">Expenses</h2>
            {expenses.length === 0 && <p className="text-sm text-slate-700">No expenses yet.</p>}
            {expenses.map((x) => (
              <div key={x.id} className="space-y-2 border-t border-slate-200 pt-2 text-sm">
                <div className="flex justify-between"><span>{x.description}</span><span className="font-semibold">{rs(x.amount)}</span></div>
                {x.approved
                  ? <p className="text-action">Approved{x.cardanoTxHash && <> <a className="font-semibold underline" href={explorer(x.cardanoTxHash)} target="_blank" rel="noreferrer">proof</a></>}</p>
                  : officer
                    ? <Btn tone="brand" disabled={busy} onClick={() => approveExpense(x)}>Approve and record on Cardano</Btn>
                    : <p className="text-slate-700">Waiting for officer approval.</p>}
              </div>
            ))}
          </Card>
        </>
      )}
    </Page>
  )
}
