import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api, errMsg, explorer, rs, type Tracking } from '../lib/api'
import { Btn, Card, Field, Msg, Page, Progress } from '../components/ui'

export default function Track() {
  const { code: urlCode } = useParams()
  const [code, setCode] = useState(urlCode ?? '')
  const [data, setData] = useState<Tracking | null>(null)
  const [msg, setMsg] = useState('')

  const load = useCallback(async (c: string) => {
    try {
      setMsg('')
      const r = await api.get<Tracking>(`/public/track/${encodeURIComponent(c.trim())}`)
      setData(r.data)
    } catch (e) {
      setData(null)
      setMsg(errMsg(e))
    }
  }, [])

  useEffect(() => { if (urlCode) void load(urlCode) }, [urlCode, load])

  async function confirm() {
    try {
      const r = await api.post<Tracking>(`/public/confirm/${encodeURIComponent(data!.trackingCode)}`)
      setData(r.data)
    } catch (e) {
      setMsg(errMsg(e))
    }
  }

  return (
    <Page title="Track your donation">
      <Card>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Donation transparency</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">Follow your contribution</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">Enter the code shared by your fundraiser to see its verification and use.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void load(code) }} className="space-y-3">
          <Field label="Tracking code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="UFT-XXXXXXXX" autoCapitalize="characters" />
          <Btn type="submit" tone="brand" disabled={!code.trim()}>Track donation</Btn>
        </form>
      </Card>
      <Msg text={msg} />
      {data && (
        <>
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Your contribution</p>
                <p className="mt-1 text-3xl font-bold tracking-tight text-brand">{rs(data.yourContribution)}</p>
                <p className="mt-1 font-semibold text-slate-900">{data.campaign.title}</p>
              </div>
              <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
                PRIVACY-PRESERVED
              </span>
            </div>
            <Progress c={data.campaign} />
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-sm">
              <div>
                <p className="text-xs text-slate-500">Total spent</p>
                <p className="font-bold text-slate-900">{rs(data.campaign.spentAmount)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Remaining balance</p>
                <p className="font-bold text-emerald-700">
                  {rs(Math.max(0, data.campaign.collectedAmount - data.campaign.spentAmount))}
                </p>
              </div>
            </div>
          </Card>
          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Blockchain Audit Trail</p>
              <h2 className="text-lg font-bold text-slate-900">Cardano &amp; Privacy Verification</h2>
            </div>
            <ol className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-ok text-xs font-bold text-white">1</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">Private commitment generated</p>
                  <p className="break-all font-mono text-xs text-slate-500">{data.privacyCommitment}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-xs font-bold text-white ${data.batchCardanoTxHash ? 'bg-ok' : 'bg-slate-300'}`}>2</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">Treasurer batch anchored on Cardano</p>
                  {data.batchCardanoTxHash ? (
                    <a className="font-semibold text-brand underline" href={explorer(data.batchCardanoTxHash)} target="_blank" rel="noreferrer">
                      View batch proof on Cardanoscan
                    </a>
                  ) : (
                    <p className="text-slate-500">Pending treasurer batch verification.</p>
                  )}
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full text-xs font-bold text-white ${data.campaign.approvalTxHash ? 'bg-ok' : 'bg-slate-300'}`}>3</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-slate-900">University officer campaign approval</p>
                  {data.campaign.approvalTxHash ? (
                    <a className="font-semibold text-brand underline" href={explorer(data.campaign.approvalTxHash)} target="_blank" rel="noreferrer">
                      View approval on Cardanoscan
                    </a>
                  ) : (
                    <p className="text-slate-500">Approved in university registry.</p>
                  )}
                </div>
              </li>
            </ol>
            {data.donorConfirmed
              ? <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800">You confirmed this donation.</p>
              : <Btn tone="ghost" onClick={confirm}>Yes, I gave this donation</Btn>}
          </Card>
          <Card>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Accountability</p>
              <h2 className="text-lg font-bold text-slate-900">How the money was used</h2>
            </div>
            {data.approvedExpenses.length === 0 && <p className="text-sm text-slate-500">No approved expenses yet.</p>}
            {data.approvedExpenses.map((x) => (
              <div key={x.id} className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-3 text-sm">
                <span className="min-w-0 flex-1">{x.description}{x.cardanoTxHash && <> <a className="font-semibold text-brand underline" href={explorer(x.cardanoTxHash)} target="_blank" rel="noreferrer">View proof</a></>}</span>
                <span className="font-semibold tabular-nums">{rs(x.amount)}</span>
              </div>
            ))}
          </Card>
          <p className="text-center text-xs text-slate-600">Other donors’ details are never shown.</p>
        </>
      )}
    </Page>
  )
}
