import { useEffect, useState, type ChangeEvent } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { api, errMsg, rs, type Campaign, type Donation } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Btn, Card, Field, Msg, Page, Progress } from '../components/ui'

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

  function normalizePhone(phone: string) {
    let digits = phone.replace(/[^\d+]/g, '')
    if (digits.startsWith('0')) digits = '+94' + digits.slice(1)
    else if (!digits.startsWith('+')) digits = '+' + digits
    return digits
  }

  function smsLink(phone: string) {
    return `sms:${normalizePhone(phone)}?body=${encodeURIComponent(smsText)}`
  }

  function whatsappLink(phone: string) {
    const waDigits = normalizePhone(phone).replace('+', '')
    return `https://wa.me/${waDigits}?text=${encodeURIComponent(smsText)}`
  }

  return (
    <Page title="Record cash donation" back>
      <Card>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Donation details</p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900">Record a cash contribution</h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">Enter the donor details and amount received in person.</p>
        </div>
        <label className="block text-sm font-semibold text-slate-700">
          Campaign
          <select
            value={campaignId}
            onChange={(e) => setCampaignId(e.target.value)}
            className="mt-1.5 block h-13 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal text-slate-900 shadow-sm focus:border-brand focus:ring-4 focus:ring-blue-100 focus:outline-none"
          >
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
        </label>
        {campaign && (
          <div className="rounded-xl bg-blue-50 p-4">
            <p className="mb-3 text-sm font-semibold text-slate-700">{campaign.clubName}</p>
            <Progress c={campaign} />
          </div>
        )}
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
          <span className="absolute right-4 bottom-5 text-xl font-semibold text-slate-500">Rs.</span>
        </div>
      </Card>
      <Msg text={msg} />
      <Btn tone="brand" className="!h-14 text-lg" disabled={!ready || busy} onClick={save}>
        {busy ? 'Saving…' : 'Confirm & generate code'}
      </Btn>
      <p className="text-center text-sm text-slate-500">The donor gets a tracking code to follow this donation.</p>

      {done && (
        <div role="dialog" aria-modal="true" aria-label="Donation recorded" className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-5">
          <div className="mx-auto w-full max-w-md space-y-4 rounded-t-3xl border border-white/60 bg-white p-6 pb-8 text-center shadow-2xl sm:rounded-3xl sm:p-8">
            <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full bg-ok">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold">Donation recorded</h2>
            <p className="text-slate-600">{rs(done.amount)} for {done.campaignTitle}</p>
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 space-y-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Tracking code</p>
                <p className="text-3xl font-bold tracking-wider text-brand">{done.trackingCode}</p>
              </div>
              <div className="mx-auto inline-block rounded-xl bg-white p-2.5 shadow-sm">
                <QRCodeSVG value={trackUrl} size={132} />
              </div>
              <p className="break-all font-mono text-[11px] text-slate-500">
                Proof: {done.privacyCommitment.slice(0, 18)}…
              </p>
            </div>
            {lastPhone ? (
              <div className="space-y-2.5">
                <a
                  href={whatsappLink(lastPhone)}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-14 w-full items-center justify-center rounded-xl bg-ok text-lg font-bold text-white"
                >
                  Share via WhatsApp
                </a>
                <a
                  href={smsLink(lastPhone)}
                  className="flex h-12 w-full items-center justify-center rounded-xl bg-action text-base font-bold text-white"
                >
                  Send SMS (Mobile only)
                </a>
              </div>
            ) : (
              <p className="text-sm text-slate-600">No phone number given. Tell the donor the code.</p>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <Btn tone="ghost" onClick={() => { void navigator.clipboard.writeText(done.trackingCode); setCopied(true) }}>
                {copied ? 'Copied!' : 'Copy code'}
              </Btn>
              <Btn tone="ghost" onClick={() => { void navigator.clipboard.writeText(smsText); setCopied(true) }}>
                Copy message
              </Btn>
            </div>
            <Btn tone="ghost" onClick={closeSheet}>Record another donation</Btn>
          </div>
        </div>
      )}
    </Page>
  )
}