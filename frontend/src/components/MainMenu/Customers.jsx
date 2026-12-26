import React, { useEffect, useState } from 'react'
import { Plus, Search, Trash2, Mail, Phone, Building2, X } from 'lucide-react'
import { crmRequest } from '../../api/crm'

const emptyForm = { name: '', company: '', email: '', phone: '' }
const field = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500'
const button = 'flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white hover:brightness-110'
const avatar = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-cyan-400 font-bold text-white'

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div role="dialog" aria-modal="true" className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6">
        <div className="mb-4 flex justify-between gap-3 text-lg font-bold">
          {title}
          <button type="button" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Customers({ customers: outer, setCustomers: setOuter }) {
  const [own, setOwn] = useState([])
  const [loading, setLoading] = useState(outer === undefined)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const customers = outer ?? own
  const setCustomers = setOuter ?? setOwn

  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [selectedId, setSelectedId] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (outer !== undefined) return
    const controller = new AbortController()

    crmRequest('/api/customers', { signal: controller.signal })
      .then(setOwn)
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [outer])

  const selected = customers.find((c) => c.id === selectedId)
  const visible = customers.filter((c) =>
    `${c.name || ''} ${c.company || ''} ${c.email || ''}`.toLowerCase().includes(query.toLowerCase())
  )

  const addCustomer = (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    crmRequest('/api/customers', {
      method: 'POST',
      body: JSON.stringify(form),
    })
      .then((customer) => {
        setCustomers((current) => [customer, ...current])
        setForm(emptyForm)
        setAdding(false)
      })
      .catch((err) => setError(err.message || 'Could not save customer'))
      .finally(() => setSaving(false))
  }

  const deleteCustomer = (customer) => {
    if (!window.confirm(`Delete ${customer.name}?`)) return
    setError('')
    setSaving(true)
    crmRequest(`/api/customers/${encodeURIComponent(customer.id)}`, { method: 'DELETE' })
      .then(() => {
        setCustomers((current) => current.filter((item) => item.id !== customer.id))
        if (selectedId === customer.id) setSelectedId(null)
      })
      .catch((err) => setError(err.message || 'Could not delete customer'))
      .finally(() => setSaving(false))
  }

  const addNote = (e) => {
    e.preventDefault()
    if (!note.trim()) return
    setError('')
    setSaving(true)
    crmRequest(`/api/customers/${encodeURIComponent(selectedId)}/notes`, {
      method: 'POST',
      body: JSON.stringify({ text: note }),
    })
      .then((customer) => {
        setCustomers((current) => current.map((item) => (item.id === customer.id ? customer : item)))
        setNote('')
      })
      .catch((err) => setError(err.message || 'Could not save note'))
      .finally(() => setSaving(false))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <label className={`${field} flex flex-1 items-center gap-2`}>
          <Search size={16} className="text-slate-400" />
          <input className="w-full outline-none" placeholder="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button disabled={saving} onClick={() => setAdding(true)} className={`${button} disabled:opacity-60`}><Plus size={16} /> Add customer</button>
      </div>

      {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((c) => (
          <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md">
            <div className="mb-3 flex items-center gap-3">
              <span className={avatar}>{c.name[0]?.toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{c.name}</p>
                <p className="flex items-center gap-1 text-sm text-slate-500"><Building2 size={13} /> {c.company}</p>
              </div>
              <button disabled={saving} aria-label="Delete customer" onClick={() => deleteCustomer(c)} className="text-slate-400 hover:text-rose-500 disabled:opacity-60">
                <Trash2 size={16} />
              </button>
            </div>
            <a href={`mailto:${c.email}`} className="flex items-center gap-2 truncate text-sm text-slate-600 hover:text-indigo-600"><Mail size={14} /> {c.email}</a>
            <a href={`tel:${c.phone}`} className="mt-1 flex items-center gap-2 text-sm text-slate-600 hover:text-indigo-600"><Phone size={14} /> {c.phone}</a>
            <button onClick={() => { setSelectedId(c.id); setNote('') }} className="mt-4 w-full rounded-lg bg-indigo-50 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100">
              View details ({c.notes?.length || 0} notes)
            </button>
          </div>
        ))}
      </div>
      {!visible.length && <p className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-400">{loading ? 'Loading customers...' : 'No customers found'}</p>}

      {adding && (
        <Modal title="Add customer" onClose={() => setAdding(false)}>
          <form onSubmit={addCustomer} className="flex flex-col gap-3">
            {Object.keys(emptyForm).map((key) => (
              <input key={key} required type={key === 'email' ? 'email' : 'text'} placeholder={key[0].toUpperCase() + key.slice(1)} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={field} />
            ))}
            <button disabled={saving} className={`${button} disabled:opacity-60`}>{saving ? 'Saving...' : 'Save customer'}</button>
          </form>
        </Modal>
      )}

      {selected && (
        <Modal title={selected.name} onClose={() => setSelectedId(null)}>
          <p className="text-sm text-slate-500">{selected.company} · {selected.email} · {selected.phone}</p>
          <form onSubmit={addNote} className="my-4 flex gap-2">
            <input className={`${field} min-w-0 flex-1`} placeholder="Add a note" value={note} onChange={(e) => setNote(e.target.value)} />
            <button disabled={saving} className={`${button} disabled:opacity-60`}>{saving ? 'Saving...' : 'Add'}</button>
          </form>
          {(selected.notes || []).map((n) => (
            <div key={n.id} className="mb-2 border-l-2 border-indigo-400 pl-3 text-sm">
              <p className="break-words">{n.text}</p>
              <p className="text-xs text-slate-400">{n.date}</p>
            </div>
          ))}
          {!selected.notes?.length && <p className="text-sm text-slate-400">No notes yet</p>}
        </Modal>
      )}
    </div>
  )
}

export default Customers