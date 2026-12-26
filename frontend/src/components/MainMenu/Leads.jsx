import React, { useEffect, useState } from 'react'
import { crmRequest } from '../../api/crm'

const statuses = ['New', 'Contacted', 'Proposal', 'Won', 'Lost']
const emptyForm = { name: '', email: '', phone: '', status: 'New' }
const field = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500'
function Leads({ leads: outerLeads, setLeads: setOuterLeads }) {
  const [ownLeads, setOwnLeads] = useState([])
  const [loading, setLoading] = useState(outerLeads === undefined)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const leads = outerLeads ?? ownLeads
  const setLeads = setOuterLeads ?? setOwnLeads

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (outerLeads !== undefined) return
    const controller = new AbortController()

    crmRequest('/api/leads', { signal: controller.signal })
      .then(setOwnLeads)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [outerLeads])

  const visible = leads.filter(
    (l) =>
      `${l.name || ''} ${l.email || ''} ${l.phone || ''}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter === 'All' || l.status === filter)
  )

  const runMutation = async (operation) => {
    setError('')
    setSaving(true)
    try {
      await operation()
    } catch (err) {
      setError(err.message || 'Lead request failed')
    } finally {
      setSaving(false)
    }
  }

  const addLead = (e) => {
    e.preventDefault()
    runMutation(async () => {
      const lead = await crmRequest('/api/leads', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setLeads((current) => [lead, ...current])
      setForm(emptyForm)
      setOpen(false)
    })
  }

  const changeStatus = (id, status) => {
    runMutation(async () => {
      const lead = await crmRequest(`/api/leads/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setLeads((current) => current.map((item) => (item.id === id ? lead : item)))
    })
  }

  const removeLead = (id) => {
    runMutation(async () => {
      await crmRequest(`/api/leads/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setLeads((current) => current.filter((lead) => lead.id !== id))
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className={`${field} flex-1`} placeholder="Search name, email, phone" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className={field} value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['All', ...statuses].map((s) => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => setOpen(true)} className="rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white hover:brightness-110">
          + Add lead
        </button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[600px] text-left text-sm">
          <thead className="bg-gradient-to-r from-[#0f172a] to-indigo-800 text-white">
            <tr>
              {['Name', 'Email', 'Phone', 'Status', 'Action'].map((h) => <th key={h} className="p-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {visible.map((l) => (
              <tr key={l.id} className="border-t border-slate-100 hover:bg-indigo-50/40">
                <td className="p-3 font-medium">{l.name}</td>
                <td className="p-3">{l.email}</td>
                <td className="p-3">{l.phone}</td>
                <td className="p-3">
                  <select disabled={saving} value={l.status} onChange={(e) => changeStatus(l.id, e.target.value)} className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-700 disabled:opacity-60">
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <button disabled={saving} onClick={() => removeLead(l.id)} className="text-red-600 hover:underline disabled:opacity-60">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <p className="py-10 text-center text-sm text-slate-400">
            {loading ? 'Loading leads...' : 'No leads found'}
          </p>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={addLead} className="flex w-full max-w-sm flex-col gap-3 rounded-2xl bg-white p-6">
            <h3 className="text-lg font-bold">Add lead</h3>
            {['name', 'email', 'phone'].map((key) => (
              <input
                key={key}
                required
                type={key === 'email' ? 'email' : 'text'}
                placeholder={key[0].toUpperCase() + key.slice(1)}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className={field}
              />
            ))}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className={field}>Cancel</button>
              <button disabled={saving} className="rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm text-white hover:brightness-110 disabled:opacity-60">{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Leads