import { useEffect, useState, type ChangeEvent } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { api, errMsg, rs, type Campaign, type Donation } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Btn, Field, Msg, Page, Progress } from '../components/ui'

export default function Collect() {
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [campaignId, setCampaignId] = useState(params.get('campaign') ?? '')
  const [f, setF] = useState({ donorName: '', donorContact: '', amount: '' })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [done, setDone] = useState<Donation | null>(null)
  const [lastPhone, setLastPhone] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    api.get<Campaign[]>('/campaigns', { params: { status: 'APPROVED' } })
      .then((r) => {
        setCampaigns(r.data)
        setCampaignId((id) => id || String(r.data[0]?.id ?? ''))
      })
      .catch((e) => setMsg(errMsg(e)))
  }, [])

  if (!user || user.role === 'OFFICER') return <Navigate to="/login" replace />

  const campaign = campaigns.find((c) => String(c.id) === campaignId)
  const ready = !!campaign && f.donorName.trim() !== '' && Number(f.amount) > 0
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })

  async function save() {
    if (busy) return
    setBusy(true)
    setMsg('')
    try {
      const { data } = await api.post<Donation>('/donations', {
        campaignId: Number(campaignId),
        donorName: f.donorName.trim(),
        donorContact: f.donorContact.trim() || null,
        amount: Number(f.amount),
      })
      setLastPhone(f.donorContact.trim())
      setDone(data)
    } catch (e) {
      setMsg(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  function closeSheet() {
    setDone(null)
    setLastPhone('')
    setCopied(false)
    setF({ donorName: '', donorContact: '', amount: '' })
    api.get<Campaign[]>('/campaigns', { params: { status: 'APPROVED' } })
      .then((r) => setCampaigns(r.data))
      .catch(() => {})
  }

  const trackUrl = done
    ? `${import.meta.env.VITE_PUBLIC_URL ?? location.origin}/track/${done.trackingCode}`
    : ''
  const smsText = done
    ? `Thank you for Rs. ${done.amount} to ${done.campaignTitle}. Track: ${trackUrl}`
    : ''

  function smsLink(phone: string) {
    let digits = phone.replace(/[^\d+]/g, '')
    if (digits.startsWith('0')) digits = '+94' + digits.slice(1)
    else if (!digits.startsWith('+')) digits = '+' + digits
    return `sms:${digits}?body=${encodeURIComponent(smsText)}`
  }

  return (
    <Page title="Record cash donation" back>
      <div className="space-y-2 rounded-2xl border border-blue-200 bg-blue-50 p-4">
        <p className="text-xs font-medium text-slate-600">Campaign</p>
        <select
          value={campaignId}
          onChange={(e) => setCampaignId(e.target.value)}
          className="block w-full bg-transparent text-lg font-bold focus:outline-none"
        >
          {campaigns.map((c) => (
            <option key={c.id} value={c.id}>{c.title}</option>
          ))}
        </select>
        {campaign && (
          <>
            <p className="text-sm text-slate-600">{campaign.clubName}</p>
            <Progress c={campaign} />
          </>
        )}
      </div>

      <Field label="Donor name *" value={f.donorName} onChange={set('donorName')} autoComplete="off" />
      <Field label="Phone number" hint="optional" type="tel" value={f.donorContact} onChange={set('donorContact')} placeholder="+94" />
      <div className="relative">
        <Field
          label="Donation amount *"
          inputMode="numeric"
          value={f.amount}
          onChange={set('amount')}
          className="!h-18 pr-16 text-3xl font-bold"
          placeholder="0"
        />
        <span className="absolute right-4 bottom-5 text-xl font-semibold text-slate-600">Rs.</span>
      </div>

      <Msg text={msg} />
      <Btn className="!h-14 text-lg" disabled={!ready || busy} onClick={save}>
        {busy ? 'Saving…' : 'Confirm & generate code'}
      </Btn>
      <p className="text-center text-sm text-slate-700">The donor gets a tracking code to follow this donation.</p>

      {done && (
        <div role="dialog" aria-modal="true" aria-label="Donation recorded" className="fixed inset-0 z-10 flex items-end bg-slate-900/55">
          <div className="mx-auto w-full max-w-[390px] space-y-3 rounded-t-3xl bg-white p-6 pb-8 text-center">
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-ok">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">Donation recorded</h2>
            <p className="text-slate-700">{rs(done.amount)} for {done.campaignTitle}</p>
            <div className="rounded-2xl bg-slate-100 p-4">
              <p className="text-sm text-slate-700">Tracking code</p>
              <p className="text-4xl font-bold tracking-wider text-brand">{done.trackingCode}</p>
            </div>
            {lastPhone ? (
              <a
                href={smsLink(lastPhone)}
                className="flex h-14 w-full items-center justify-center rounded-xl bg-action text-lg font-bold text-white"
              >
                Send SMS to donor
              </a>
            ) : (
              <p className="text-sm text-slate-600">No phone number given. Tell the donor the code.</p>
            )}
            <Btn tone="ghost" onClick={() => { void navigator.clipboard.writeText(done.trackingCode); setCopied(true) }}>
              {copied ? 'Copied' : 'Copy code'}
            </Btn>
            <Btn tone="ghost" onClick={closeSheet}>Record another donation</Btn>
          </div>
        </div>
      )}
    </Page>
  )
}