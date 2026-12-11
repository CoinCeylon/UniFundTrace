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
    officerCode: '',
  })
  const [msg, setMsg] = useState('')
  const set = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value })

  async function go(e: FormEvent) {
    e.preventDefault()
    try {
      const user = await submit(mode, mode === 'login' ? { email: f.email, password: f.password } : f)
      navigate(user.role === 'VOLUNTEER' ? '/collect' : '/dashboard')
    } catch (err) {
      setMsg(errMsg(err))
    }
  }

  return (
    <Page title={mode === 'login' ? 'Sign in' : 'Create account'}>
      <Card>
        <form onSubmit={go} className="space-y-4">
          {mode === 'register' && <Field label="Name" value={f.name} onChange={set('name')} required />}
          <Field label="Email" type="email" value={f.email} onChange={set('email')} required />
          <Field label="Password" type="password" minLength={6} value={f.password} onChange={set('password')} required />
          {mode === 'register' && (
            <>
              <label className="block text-sm font-semibold">
                Role
                <select value={f.role} onChange={set('role')} className="mt-1.5 block h-13 w-full rounded-xl border-[1.5px] border-slate-400 bg-white px-3 text-base font-normal">
                  <option value="VOLUNTEER">Volunteer (collects cash)</option>
                  <option value="TREASURER">Club treasurer</option>
                  <option value="OFFICER">University officer</option>
                </select>
              </label>
              <Field label="Club name" hint="optional for volunteers" value={f.clubName} onChange={set('clubName')} />
              {f.role === 'OFFICER' && (
                <Field
                  label="Officer access code"
                  type="password"
                  value={f.officerCode}
                  onChange={set('officerCode')}
                  required
                />
              )}
            </>
          )}
          <Msg text={msg} />
          <Btn type="submit" tone="brand">{mode === 'login' ? 'Sign in' : 'Create account'}</Btn>
        </form>
      </Card>
      <button className="w-full text-sm font-semibold text-brand" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setMsg('') }}>
        {mode === 'login' ? 'New here? Create an account' : 'Already registered? Sign in'}
      </button>
    </Page>
  )
}
