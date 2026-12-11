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
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <p className={`mt-1 text-xl font-bold ${tone}`}>{rs(value)}</p>
    </div>
  )
}

export default function Finance() {
  const { user } = useAuth()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [selected, setSelected] = useState('')
  const [report, setReport] = useState<Report | null>(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    api.get<Campaign[]>('/campaigns')
      .then((response) => {
        setCampaigns(response.data)
        setSelected(String(response.data[0]?.id ?? ''))
      })
      .catch((error) => setMsg(errMsg(error)))
  }, [])

  useEffect(() => {
    if (!selected) return
    api.get<Report>(`/finance/campaign/${selected}`)
      .then((response) => setReport(response.data))
      .catch((error) => setMsg(errMsg(error)))
  }, [selected])

  if (!user || user.role === 'VOLUNTEER') return <Navigate to="/" replace />

  return (
    <Page title="Finance">
      <select
        aria-label="Campaign"
        value={selected}
        onChange={(event) => {
          setReport(null)
          setSelected(event.target.value)
        }}
        className="block h-12 w-full rounded-xl border-[1.5px] border-slate-400 bg-white px-3 text-base font-semibold"
      >
        {campaigns.map((campaign) => (
          <option key={campaign.id} value={campaign.id}>{campaign.title}</option>
        ))}
      </select>
      <Msg text={msg} />

      {report && (
        <>
          <Card>
            <p className="text-sm text-slate-600">{report.clubName}</p>
            <h2 className="text-lg font-bold">{report.title}</h2>
            <p className="text-3xl font-bold text-brand">{rs(report.balance)}</p>
            <p className="text-sm text-slate-600">Balance: verified cash minus approved spending</p>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Stat label="Total collected" value={report.income} />
            <Stat label="Cash verified" value={report.verifiedIncome} tone="text-action" />
            <Stat label="Spent (approved)" value={report.approvedOutgoing} />
            <Stat label="Awaiting approval" value={report.pendingOutgoing} tone="text-amber-700" />
          </div>

          <Card>
            <h2 className="font-bold">Collectors</h2>
            {report.collectors.length === 0 && <p className="text-sm text-slate-600">No donations yet.</p>}
            {report.collectors.map((collector) => (
              <div key={collector.name} className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span>{collector.name} <span className="text-slate-600">({collector.donations})</span></span>
                <span className="font-semibold">{rs(collector.total)}</span>
              </div>
            ))}
          </Card>

          <Card>
            <h2 className="font-bold">Incomes</h2>
            {report.incomes.length === 0 && <p className="text-sm text-slate-600">No donations yet.</p>}
            {report.incomes.map((income) => (
              <div key={income.id} className="space-y-0.5 border-t border-slate-200 pt-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold">{income.donorName}</span>
                  <span className="font-semibold">{rs(income.amount)}</span>
                </div>
                <p className="text-slate-600">
                  {income.trackingCode} · {income.collectorName} · {fmtDate(income.at)} ·{' '}
                  <span className={income.verified ? 'text-action' : 'text-amber-700'}>
                    {income.verified ? 'Verified' : 'Not yet verified'}
                  </span>
                </p>
              </div>
            ))}
          </Card>

          <Card>
            <h2 className="font-bold">Outgoings (reasons)</h2>
            {report.outgoings.length === 0 && <p className="text-sm text-slate-600">No expenses yet.</p>}
            {report.outgoings.map((outgoing) => (
              <div key={outgoing.id} className="space-y-0.5 border-t border-slate-200 pt-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-semibold">{outgoing.description}</span>
                  <span className="font-semibold">{rs(outgoing.amount)}</span>
                </div>
                <p className="text-slate-600">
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
