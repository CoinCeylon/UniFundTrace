import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, errMsg, type Campaign } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Btn, ICONS, Icon, Msg, Page, Progress } from '../components/ui'

export default function Campaigns() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [list, setList] = useState<Campaign[] | null>(null)
  const [msg, setMsg] = useState('')
  const collector = user?.role === 'VOLUNTEER' || user?.role === 'TREASURER'

  useEffect(() => {
    api.get<Campaign[]>('/campaigns', { params: { status: 'APPROVED' } })
      .then((r) => setList(r.data))
      .catch((e) => setMsg(errMsg(e)))
  }, [])

  return (
    <Page title="Explore campaigns">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-brand p-6 text-white shadow-[0_16px_40px_rgba(30,64,175,0.18)] sm:p-9">
        <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border-[32px] border-white/5" aria-hidden="true" />
        <div className="relative max-w-2xl">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold text-blue-50">
            <span className="h-2 w-2 rounded-full bg-emerald-300" />
            University-verified campaigns
          </p>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Make every contribution count.</h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
            Support student-led causes and follow how verified donations are collected and used.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-blue-100">
            <span><strong className="text-white">{list?.length ?? '—'}</strong> active campaigns</span>
            <span className="flex items-center gap-2"><Icon d={ICONS.heart} size={17} /> Transparent giving, built on trust</span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Explore causes</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Active campaigns</h2>
        </div>
        {list && list.length > 0 && (
          <p className="text-sm text-slate-500">{list.length} {list.length === 1 ? 'campaign' : 'campaigns'}</p>
        )}
      </div>
      <Msg text={msg} />
      {list === null && !msg && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500" role="status">
          Loading approved campaigns…
        </div>
      )}
      {list?.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-brand">
            <Icon d={ICONS.heart} />
          </div>
          <h3 className="mt-3 font-semibold text-slate-900">No active campaigns yet</h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Approved university campaigns will appear here when they are ready to receive support.
          </p>
        </div>
      )}
      {!!list?.length && (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((c) => (
            <article key={c.id} className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(15,23,42,0.08)] sm:p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-teal-50 text-action">
                  <Icon d={ICONS.heart} size={24} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    APPROVED
                  </div>
                  <h3 className="text-lg font-bold leading-snug text-slate-900">{c.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{c.clubName}</p>
                </div>
              </div>
              <p className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">{c.purpose}</p>
              <Progress c={c} />
              <Btn tone="brand" className="mt-auto" onClick={() => navigate(collector ? `/collect?campaign=${c.id}` : '/track')}>
                {collector ? 'Record cash donation' : 'Track a donation'}
              </Btn>
            </article>
          ))}
        </div>
      )}
    </Page>
  )
}