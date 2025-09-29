import React, { useEffect, useState } from 'react'
import { useApi } from '../context/ApiContext.jsx'

export default function UserProfile() {
  const { api } = useApi()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const me = await api.user.getMe()
        if (active) setProfile(me)
      } catch (err) {
        if (active) setError(err?.data?.message || err.message)
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => { active = false }
  }, [api])

  async function onSave() {
    setLoading(true)
    try {
      const res = await api.user.updateMe(profile)
      setProfile(res)
    } catch (err) {
      setError(err?.data?.message || err.message)
    } finally { setLoading(false) }
  }

  if (loading) return <div className="text-sm text-neutral-500">Loading...</div>
  if (error) return <div className="text-sm text-red-600">{error}</div>
  if (!profile) return <div className="text-sm text-neutral-500">No profile</div>

  return (
    <div>
      <h2 className="text-xl font-semibold mb-3">Profile</h2>
      <div className="grid gap-2 max-w-sm">
        <input className="border border-neutral-300 rounded px-3 py-2" value={profile.name || ''} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Name" />
        <input className="border border-neutral-300 rounded px-3 py-2 bg-neutral-100" value={profile.email || ''} disabled placeholder="Email" />
        <button className="bg-blue-600 text-white rounded px-3 py-2" onClick={onSave}>Save</button>
      </div>
    </div>
  )
}