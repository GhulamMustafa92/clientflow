import React, { useState } from 'react'

const statuses = ['New', 'Contacted', 'Proposal', 'Won', 'Lost']
const emptyForm = { name: '', email: '', phone: '', status: 'New' }
const field = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500'

// Dashboard se leads/setLeads aayein to wahi use honge, warna apni state
function Leads({ leads: outerLeads, setLeads: setOuterLeads }) {
  const [ownLeads, setOwnLeads] = useState([])
  const leads = outerLeads ?? ownLeads
  const setLeads = setOuterLeads ?? setOwnLeads

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const visible = leads.filter(
    (l) =>
      `${l.name} ${l.email} ${l.phone}`.toLowerCase().includes(query.toLowerCase()) &&
      (filter === 'All' || l.status === filter)
  )

  const addLead = (e) => {
    e.preventDefault()
    setLeads([{ id: crypto.randomUUID(), ...form }, ...leads])
    setForm(emptyForm)
    setOpen(false)
  }

  const changeStatus = (id, status) =>
    setLeads(leads.map((l) => (l.id === id ? { ...l, status } : l)))

  const removeLead = (id) => setLeads(leads.filter((l) => l.id !== id))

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
                  <select value={l.status} onChange={(e) => changeStatus(l.id, e.target.value)} className="rounded-full bg-indigo-100 px-3 py-1 text-indigo-700">
                    {statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <button onClick={() => removeLead(l.id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && <p className="py-10 text-center text-sm text-slate-400">No leads found</p>}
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
              <button className="rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm text-white hover:brightness-110">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

export default Leads