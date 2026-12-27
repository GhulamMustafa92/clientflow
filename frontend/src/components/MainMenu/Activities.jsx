import React, { useEffect, useState } from 'react'
import { Phone, Mail, Users, StickyNote, Trash2, Plus } from 'lucide-react'
import { crmRequest } from '../../api/crm'

const types = { Call: Phone, Email: Mail, Meeting: Users, Note: StickyNote }
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const field = 'rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500'
const toItem = (activity) => ({
  ...activity,
  id: activity.id ?? activity._id,
  time: activity.time || (activity.createdAt ? new Date(activity.createdAt).toLocaleString() : ''),
})

function Activities() {
  const [items, setItems] = useState([])
  const [type, setType] = useState('Call')
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    crmRequest('/api/activities', { signal: controller.signal })
      .then((activities) => setItems(activities.map(toItem)))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
    return () => controller.abort()
  }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setError('')
    try {
      const saved = await crmRequest('/api/activities', {
        method: 'POST',
        body: JSON.stringify({ type, text: text.trim() }),
      })
      setItems((current) => [toItem(saved), ...current])
      setText('')
      setFilter('All')
    } catch (err) {
      setError(err.message || 'Activity save nahi ho saki')
    }
  }

  const remove = async (id) => {
    setError('')
    try {
      await crmRequest(`/api/activities/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setItems((current) => current.filter((activity) => activity.id !== id))
    } catch (err) {
      setError(err.message || 'Activity delete nahi ho saki')
    }
  }

  const shown = items.filter((activity) => filter === 'All' || (activity.type ?? 'Note') === filter)

  return (
    <div className="space-y-4">
      <form onSubmit={add} className={`${panel} flex flex-wrap gap-3`}>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label="Activity type" className={field}>
          {Object.keys(types).map((t) => <option key={t}>{t}</option>)}
        </select>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Kya hua? e.g. Ali ko follow-up call ki" aria-label="Activity details" className={`${field} min-w-0 flex-1 basis-60`} />
        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white">
          <Plus size={16} /> Add activity
        </button>
      </form>
      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className={panel}>
        <div className="mb-4 flex flex-wrap gap-2">
          {['All', ...Object.keys(types)].map((t) => (
            <button key={t} onClick={() => setFilter(t)} className={`rounded-full px-4 py-1 text-sm ${filter === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              {t}
            </button>
          ))}
        </div>

        {shown.map((activity) => {
          const Icon = types[activity.type] ?? StickyNote
          return (
            <div key={activity.id} className="flex items-start gap-3 border-t border-slate-100 py-3 text-sm">
              <span className="rounded-full bg-indigo-100 p-2 text-indigo-700"><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="break-words">{activity.text}</p>
                <p className="text-xs text-slate-400">{activity.type ?? 'Note'}, {activity.time}</p>
              </div>
              <button onClick={() => remove(activity.id)} aria-label="Delete activity" className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button>
            </div>
          )
        })}

        {!shown.length && <p className="py-6 text-center text-sm text-slate-500">Yahan koi activity nahi. Upar se add karein.</p>}
      </div>
    </div>
  )
}

export default Activities
