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
      <form onSubmit={(e) => { e.preventDefault(); void load(code) }} className="space-y-3">
        <Field label="Tracking code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="UFT-XXXXXXXX" autoCapitalize="characters" />
        <Btn type="submit" tone="brand" disabled={!code.trim()}>Track now</Btn>
      </form>
      <Msg text={msg} />
      {data && (
        <>
          <Card>
            <p className="text-sm text-slate-700">Your donation</p>
            <p className="text-3xl font-bold">{rs(data.yourContribution)}</p>
            <p className="font-semibold">{data.campaign.title}</p>
            <Progress c={data.campaign} />
          </Card>
          <Card>
            <h2 className="font-bold">Cash handover</h2>
            {data.batchCardanoTxHash
              ? <p className="text-sm">Counted by the treasurer and recorded on Cardano. <a className="font-semibold text-brand underline" href={explorer(data.batchCardanoTxHash)} target="_blank" rel="noreferrer">View proof</a></p>
              : <p className="text-sm text-slate-700">Not handed over to the treasurer yet.</p>}
            {data.donorConfirmed
              ? <p className="text-sm font-semibold text-action">You confirmed this donation.</p>
              : <Btn tone="ghost" onClick={confirm}>Yes, I gave this donation</Btn>}
          </Card>
          <Card>
            <h2 className="font-bold">How the money was used</h2>
            {data.approvedExpenses.length === 0 && <p className="text-sm text-slate-700">No approved expenses yet.</p>}
            {data.approvedExpenses.map((x) => (
              <div key={x.id} className="flex justify-between gap-3 border-t border-slate-200 pt-2 text-sm">
                <span>{x.description}{x.cardanoTxHash && <> <a className="font-semibold text-brand underline" href={explorer(x.cardanoTxHash)} target="_blank" rel="noreferrer">proof</a></>}</span>
                <span className="font-semibold">{rs(x.amount)}</span>
              </div>
            ))}
          </Card>
          <p className="text-center text-xs text-slate-600">Other donors’ details are never shown.</p>
        </>
      )}
    </Page>
  )
}
