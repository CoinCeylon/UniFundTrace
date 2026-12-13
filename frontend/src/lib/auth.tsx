
import { createContext, useContext, useState, type ReactNode } from 'react'
import { api, type User } from './api'

interface SubmitResult {
  user?: User
  message?: string
}

interface Auth {
  user: User | null
  submit: (mode: 'login' | 'register', body: object) => Promise<SubmitResult>
  logout: () => void
}

const Ctx = createContext<Auth>(null as unknown as Auth)
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(
    () => JSON.parse(localStorage.getItem('uft_user') ?? 'null')
  )

  async function submit(mode: 'login' | 'register', body: object): Promise<SubmitResult> {
    const { data } = await api.post(`/auth/${mode}`, body)

    // Registration does not authenticate the user.
    if (mode === 'register') {
      return {
        user: data.user,
        message: data.message
      }
    }

    // Only successful login stores the JWT.
    localStorage.setItem('uft_token', data.token)
    localStorage.setItem('uft_user', JSON.stringify(data.user))
    setUser(data.user)

    return { user: data.user }
  }

  function logout() {
    localStorage.removeItem('uft_token')
    localStorage.removeItem('uft_user')
    setUser(null)
  }

  return (
    <Ctx.Provider value={{ user, submit, logout }}>
      {children}
    </Ctx.Provider>
  )
}
