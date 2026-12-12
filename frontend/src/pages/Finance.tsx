import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api, errMsg, rs, type Campaign } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Card, Msg, Page } from '../components/ui'

const ORIGIN = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/api$/, '')
const fmtDate = (value: string) =>
  new Date(value).toLocaleDateString('en-LK', { day: 'numeric', month: 'short', year: 'numeric' })

interface Report {
  title: string
  clubName: string
  target: number
  income: number
  verifiedIncome: number
  approvedOutgoing: number
  pendingOutgoing: number
  balance: number
  collectors: { name: string; donations: number; total: number }[]
  incomes: {
    id: number
    trackingCode: string
    donorName: string
    amount: number
    collectorName: string
    verified: boolean
    at: string
  }[]
  outgoings: {
    id: number
    description: string
    amount: number
    approved: boolean
    billUrl: string | null
    billHash: string | null
    submittedBy: string | null
    approvedBy: string | null
    at: string
  }[]
}

function Stat({ label, value, tone = 'text-slate-900' }: {
  label: string
  value: number
  tone?: string
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_6px_18px_rgba(15,23,42,0.04)] sm:p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={`mt-2 text-xl font-bold tracking-tight sm:text-2xl ${tone}`}>{rs(value)}</p>
    </div>
  )
}

export default function Finance() {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [selected, setSelected] = useState('')
  const [report, setReport] = useState<Report | null>(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<Campaign[]>('/campaigns')
      .then((response) => {
        setCampaigns(response.data)
        setSelected(String(response.data[0]?.id ?? ''))
        if (response.data.length === 0) setLoading(false)
      })
      .catch((error) => {
        setMsg(errMsg(error))
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (!selected) return
    api.get<Report>(`/finance/campaign/${selected}`)
      .then((response) => setReport(response.data))
      .catch((error) => setMsg(errMsg(error)))
      .finally(() => setLoading(false))
  }, [selected])

  if (!user || user.role === 'VOLUNTEER') return <Navigate to="/" replace />

  return (
    <Page title="Finance">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-900 p-6 text-white shadow-[0_16px_40px_rgba(15,23,42,0.14)] sm:p-8">
        <div className="relative max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Transparent by design</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Campaign finances</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">Review verified cash, approved spending and the evidence behind every movement.</p>
        </div>
      </section>

      <label className="block text-sm font-semibold text-slate-700">
        Select campaign
        <select
          aria-label="Campaign"
          value={selected}
          onChange={(event) => {
            setReport(null)
            setLoading(true)
            setMsg('')
            setSelected(event.target.value)
          }}
          className="mt-1.5 block h-13 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal text-slate-900 shadow-sm transition focus:border-brand focus:ring-4 focus:ring-blue-100 focus:outline-none"
        >
          {campaigns.length === 0 && <option value="">No campaigns available</option>}
          {campaigns.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>{campaign.title}</option>
          ))}
        </select>
      </label>
      <Msg text={msg} />
      {loading && (
        <div role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          Loading campaign finances…
        </div>
      )}

      {report && (
        <>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-brand">{report.clubName}</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">{report.title}</h2>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">LIVE REPORT</span>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 sm:p-5">
              <p className="text-sm font-medium text-slate-500">Available balance</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-brand sm:text-4xl">{rs(report.balance)}</p>
              <p className="mt-1 text-xs text-slate-500">Verified cash minus approved spending</p>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total collected" value={report.income} />
            <Stat label="Cash verified" value={report.verifiedIncome} tone="text-action" />
            <Stat label="Spent (approved)" value={report.approvedOutgoing} />
            <Stat label="Awaiting approval" value={report.pendingOutgoing} tone="text-amber-700" />
          </div>

          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">People</p>
              <h2 className="text-lg font-bold text-slate-900">Collectors</h2>
            </div>
            {report.collectors.length === 0 && <p className="text-sm text-slate-500">No donations yet.</p>}
            {report.collectors.map((collector) => (
              <div key={collector.name} className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span>{collector.name} <span className="text-slate-600">({collector.donations})</span></span>
                <span className="font-semibold">{rs(collector.total)}</span>
              </div>
            ))}
          </Card>

          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Contributions</p>
              <h2 className="text-lg font-bold text-slate-900">Income history</h2>
            </div>
            {report.incomes.length === 0 && <p className="text-sm text-slate-500">No donations yet.</p>}
            {report.incomes.map((income) => (
              <div key={income.id} className="space-y-0.5 border-t border-slate-200 pt-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">{income.donorName}</span>
                  <span className="font-semibold">{rs(income.amount)}</span>
                </div>
                <p className="break-words text-slate-500">
                  {income.trackingCode} · {income.collectorName} · {fmtDate(income.at)} ·{' '}
                  <span className={income.verified ? 'text-action' : 'text-amber-700'}>
                    {income.verified ? 'Verified' : 'Not yet verified'}
                  </span>
                </p>
              </div>
            ))}
          </Card>

          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Spending</p>
              <h2 className="text-lg font-bold text-slate-900">Expense history</h2>
            </div>
            {report.outgoings.length === 0 && <p className="text-sm text-slate-500">No expenses yet.</p>}
            {report.outgoings.map((outgoing) => (
              <div key={outgoing.id} className="space-y-0.5 border-t border-slate-200 pt-2 text-sm">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="font-semibold">{outgoing.description}</span>
                  <span className="font-semibold">{rs(outgoing.amount)}</span>
                </div>
                <p className="break-words text-slate-500">
                  {outgoing.submittedBy ?? '—'} · {fmtDate(outgoing.at)} ·{' '}
                  <span className={outgoing.approved ? 'text-action' : 'text-amber-700'}>
                    {outgoing.approved ? `Approved by ${outgoing.approvedBy}` : 'Awaiting approval'}
                  </span>
                </p>
                {outgoing.billUrl && (
                  <a
                    href={`${ORIGIN}${outgoing.billUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-brand underline"
                  >
                    View bill
                  </a>
                )}
              </div>
            ))}
          </Card>
        </>
      )}
    </Page>
  )
}
