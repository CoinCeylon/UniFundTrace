import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { rs, type Campaign } from '../lib/api'



export const Card = ({ children }: { children: ReactNode }) => (
  <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">{children}</section>
)

export function Field({ label, hint, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      {hint && <span className="ml-1 font-normal text-slate-600">({hint})</span>}
      <input
        {...p}
        className={`mt-1.5 block h-13 w-full rounded-xl border-[1.5px] border-slate-400 bg-white px-3.5 text-base font-normal focus:border-brand focus:ring-4 focus:ring-blue-100 focus:outline-none ${className}`}
      />
    </label>
  )
}

export function Btn({ tone = 'action', className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'action' | 'brand' | 'ghost' }) {
  const t = { action: 'bg-action text-white', brand: 'bg-brand text-white', ghost: 'border-[1.5px] border-brand bg-white text-brand' }[tone]
  return <button {...p} className={`h-12 w-full rounded-xl px-4 text-base font-bold disabled:opacity-40 ${t} ${className}`} />
}

export function Progress({ c }: { c: Campaign }) {
  const pct = Math.min(100, Math.round((c.collectedAmount / c.targetAmount) * 100))
  return (
    <div>
      <div className="h-2 rounded-full bg-slate-200"><div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} /></div>
      <p className="mt-1.5 text-sm text-slate-700">{rs(c.collectedAmount)} raised of {Number(c.targetAmount).toLocaleString('en-LK')}</p>
    </div>
  )
}

export const Msg = ({ text }: { text: string }) =>
  text ? <p role="status" className="rounded-lg bg-slate-200 p-3 text-sm text-slate-900">{text}</p> : null

export const Icon = ({ d, size = 24 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

export const ICONS = {
  home: 'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.3-4.3',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
  bell: 'M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0',
}

export function Page({ title, back, children }: { title: string; back?: boolean; children: ReactNode }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const collector = user?.role === 'VOLUNTEER' || user?.role === 'TREASURER'
  const tab = ({ isActive }: { isActive: boolean }) =>
    `flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold ${isActive ? 'text-brand' : 'text-slate-600'}`

  return (
    <div className="mx-auto flex min-h-screen max-w-[390px] flex-col bg-slate-50">
      <header className="flex h-16 items-center justify-between bg-brand px-5 text-white">
        <div className="flex items-center gap-2">
          {back && (
            <button aria-label="Back" onClick={() => navigate(-1)} className="-ml-2 p-2">
              <Icon d="M15 18l-6-6 6-6" />
            </button>
          )}
          <h1 className="text-xl font-bold">{title}</h1>
        </div>
        {!back && <button aria-label="Notifications"><Icon d={ICONS.bell} /></button>}
      </header>

      <main className="flex-1 space-y-4 p-5">{children}</main>

      <nav className="sticky bottom-0 flex border-t border-slate-200 bg-white">
        <NavLink to="/" end className={tab}><Icon d={ICONS.home} />Home</NavLink>
        {collector && <NavLink to="/collect" className={tab}><Icon d={ICONS.plus} />Record cash</NavLink>}
        <NavLink to="/track" className={tab}><Icon d={ICONS.search} />Track</NavLink>
        {user && user.role !== 'VOLUNTEER' && (
          <NavLink to="/finance" className={tab}><Icon d={ICONS.home} />Finance</NavLink>
        )}
        <NavLink to={user ? '/dashboard' : '/login'} className={tab}>
          <Icon d={ICONS.user} />{user ? 'Dashboard' : 'Sign in'}
        </NavLink>
      </nav>
    </div>
  )
}
