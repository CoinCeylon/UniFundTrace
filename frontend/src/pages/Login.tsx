
import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { errMsg } from '../lib/api'
import { useAuth } from '../lib/auth'
import { Btn, Card, Field, Msg, Page } from '../components/ui'

export default function Login() {
  const { submit } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [f, setF] = useState({
    name: '',
    email: '',
    password: '',
    role: 'VOLUNTEER',
    clubName: '',
  })
  const [msg, setMsg] = useState('')

  const set = (k: keyof typeof f) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setF({ ...f, [k]: e.target.value })

  async function go(e: FormEvent) {
    e.preventDefault()
    setMsg('')

    try {
      const result = await submit(
        mode,
        mode === 'login'
          ? { email: f.email, password: f.password }
          : f
      )

      if (mode === 'register') {
        setMsg(
          result.message ??
          'Registration submitted. Please wait for Officer approval.'
        )
        setMode('login')
        setF({ ...f, password: '' })
        return
      }

      const user = result.user

      if (!user) {
        setMsg('Login failed. Please try again.')
        return
      }

      navigate(user.role === 'VOLUNTEER' ? '/collect' : '/dashboard')

    } catch (err) {
      setMsg(errMsg(err))
    }
  }

  return (
    <Page title={mode === 'login' ? 'Sign in' : 'Create account'}>
      <div className="mx-auto w-full max-w-lg">

        <div className="mb-5 rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-brand p-6 text-white shadow-[0_16px_40px_rgba(30,64,175,0.14)] sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
            UniFundTrace community
          </p>

          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {mode === 'login'
              ? 'Welcome back.'
              : 'Join transparent giving.'}
          </h2>

          <p className="mt-2 text-sm leading-6 text-blue-100">
            {mode === 'login'
              ? 'Sign in to continue managing and following trusted university campaigns.'
              : 'Create an account to take part in verified university fundraising.'}
          </p>
        </div>

        <Card>
          <form onSubmit={go} className="space-y-4">

            {mode === 'register' && (
              <Field
                label="Name"
                value={f.name}
                onChange={set('name')}
                required
              />
            )}

            <Field
              label="Email"
              type="email"
              value={f.email}
              onChange={set('email')}
              required
            />

            <Field
              label="Password"
              type="password"
              minLength={6}
              value={f.password}
              onChange={set('password')}
              required
            />

            {mode === 'register' && (
              <>
                <label className="block text-sm font-semibold">
                  Role

                  <select
                    value={f.role}
                    onChange={set('role')}
                    className="mt-1.5 block h-13 w-full rounded-xl border-[1.5px] border-slate-400 bg-white px-3 text-base font-normal"
                  >
                    <option value="VOLUNTEER">
                      Volunteer (collects cash)
                    </option>

                    <option value="TREASURER">
                      Club treasurer
                    </option>
                  </select>
                </label>

                <Field
                  label="Club name"
                  hint="Optional for volunteers"
                  value={f.clubName}
                  onChange={set('clubName')}
                />

                <p className="text-sm text-slate-600">
                  Your account must be approved by a University Officer
                  before you can sign in.
                </p>
              </>
            )}

            <Msg text={msg} />

            <Btn type="submit" tone="brand">
              {mode === 'login' ? 'Sign in' : 'Submit registration'}
            </Btn>

          </form>
        </Card>

        <button
          className="mt-4 w-full rounded-xl px-4 py-3 text-sm font-semibold text-brand transition hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          onClick={() => {
            setMode(mode === 'login' ? 'register' : 'login')
            setMsg('')
          }}
        >
          {mode === 'login'
            ? 'New here? Create an account'
            : 'Already registered? Sign in'}
        </button>

      </div>
    </Page>
  )
}
