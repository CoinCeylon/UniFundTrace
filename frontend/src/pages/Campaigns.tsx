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
    <Page title="UniFundTrace">
      <h2 className="text-xl font-bold">Active campaigns</h2>
      <Msg text={msg} />
      {list?.length === 0 && (
        <p className="text-slate-700">
          No approved campaigns yet. A club treasurer creates one and a university officer approves it.
        </p>
      )}
      {list?.map((c) => (
        <div key={c.id} className="space-y-3 rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.08)]">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 flex-none items-center justify-center rounded-xl bg-teal-100 text-action">
              <Icon d={ICONS.heart} size={28} />
            </div>
            <div>
              <h3 className="text-base font-bold">{c.title}</h3>
              <p className="text-sm text-slate-600">{c.clubName}</p>
            </div>
          </div>
          <Progress c={c} />
          {collector
            ? <Btn tone="brand" onClick={() => navigate(`/collect?campaign=${c.id}`)}>Record cash donation</Btn>
            : <Btn tone="brand" onClick={() => navigate('/track')}>Donate</Btn>}
        </div>
      ))}
    </Page>
  )
}