import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { rs, type Campaign } from '../lib/api'



export const Card = ({ children }: { children: ReactNode }) => (
  <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_24px_rgba(15,23,42,0.04)] sm:p-6">{children}</section>
)

export function Field({ label, hint, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      {hint && <span className="ml-1 font-normal text-slate-600">({hint})</span>}
      <input
        {...p}
        className={`mt-1.5 block h-13 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-base font-normal transition focus:border-brand focus:ring-4 focus:ring-blue-100 focus:outline-none ${className}`}
      />
    </label>
  )
}

export function Btn({ tone = 'action', className = '', style, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'action' | 'brand' | 'ghost' }) {
  const t = {
    action: 'bg-teal-700 text-white shadow-sm hover:bg-teal-800',
    brand: 'bg-blue-700 text-white shadow-sm hover:bg-blue-800',
    ghost: 'bg-indigo-600 text-white shadow-sm hover:bg-indigo-700',
  }[tone]
  const bg = { action: '#0f766e', brand: '#1e40af', ghost: '#4f46e5' }[tone]
  return (
    <button
      {...p}
      style={{ backgroundColor: bg, color: '#ffffff', ...style }}
      className={`h-12 w-full rounded-xl px-4 text-base font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:opacity-50 ${t} ${className}`}
    />
  )
}

export function Progress({ c }: { c: Campaign }) {
  const pct = c.targetAmount > 0
    ? Math.min(100, Math.round((c.collectedAmount / c.targetAmount) * 100))
    : 0
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-semibold text-slate-900">{rs(c.collectedAmount)} raised</span>
        <span className="text-slate-500">{pct}% of {rs(c.targetAmount)}</span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label="Campaign fundraising progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export const Msg = ({ text }: { text: string }) =>
  text ? (
    <p role="status" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900">
      {text}
    </p>
  ) : null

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
  finance: 'M3 3v18h18M18 17V9M13 17V5M8 17v-3',
}

export function Page({ title, back, children }: { title: string; back?: boolean; children: ReactNode }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const collector = user?.role === 'VOLUNTEER' || user?.role === 'TREASURER'
  const links = [
    { to: '/', label: 'Explore', icon: ICONS.home, visible: true },
    { to: '/collect', label: 'Collect cash', icon: ICONS.plus, visible: collector },
    { to: '/track', label: 'Track donation', icon: ICONS.search, visible: true },
    { to: '/finance', label: 'Finance', icon: ICONS.finance, visible: !!user && user.role !== 'VOLUNTEER' },
    {
      to: user ? '/dashboard' : '/login',
      label: !user ? 'Sign in' : user.role === 'TREASURER' ? 'FundUp' : 'Dashboard',
      icon: ICONS.user,
      visible: !user || user.role !== 'VOLUNTEER',
    },
  ].filter((link) => link.visible)

  const navClass = (active: boolean, mobile = false) => [
    'flex items-center font-semibold transition-colors',
    mobile ? 'min-w-0 flex-1 flex-col gap-1 px-1 py-2 text-[11px]' : 'gap-2 rounded-xl px-3 py-2 text-sm',
    active
      ? mobile ? 'text-brand' : 'bg-blue-50 text-brand'
      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
  ].join(' ')

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <div className="h-1 w-full bg-gradient-to-r from-blue-700 via-teal-600 to-emerald-500" />
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          {back && (
            <button aria-label="Back" onClick={() => navigate(-1)} className="-ml-2 rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
              <Icon d="M15 18l-6-6 6-6" />
            </button>
          )}
          <div className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-blue-50 text-brand">
            <Icon d={ICONS.heart} size={21} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand">UniFundTrace</p>
            <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">{title}</h1>
          </div>
        </div>
        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => navClass(isActive)}>
              <Icon d={link.icon} size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-none items-center gap-3">
          {user && (
            <div className="hidden text-right xl:block">
              <p className="max-w-40 truncate text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{user.role === 'TREASURER' ? user.clubName || 'Club treasurer' : user.role === 'OFFICER' ? 'University officer' : 'Volunteer'}</p>
            </div>
          )}
          {user && (
            <button onClick={logout} className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-brand">
              Sign out
            </button>
          )}
        </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 pb-24 sm:px-6 sm:py-8 sm:pb-28 lg:px-8 lg:pb-10">{children}</main>

      <nav aria-label="Mobile navigation" className="fixed inset-x-0 bottom-0 z-20 flex border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(15,23,42,0.05)] backdrop-blur lg:hidden">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.to === '/'} className={({ isActive }) => navClass(isActive, true)}>
            <Icon d={link.icon} size={21} />
            <span className="truncate">{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
