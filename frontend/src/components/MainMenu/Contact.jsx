import React, { useEffect, useState } from 'react'
import { Search, Plus, Pencil, Trash2, Mail, Phone } from 'lucide-react'

const empty = { name: '', email: '', phone: '', company: '' }
const field = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500'
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'

const load = () => {
  try {
    return JSON.parse(localStorage.getItem('crm.contacts')) ?? []
  } catch {
    return []
  }
}

function Contact() {
  const [contacts, setContacts] = useState(load)
  const [form, setForm] = useState(empty)
  const [editId, setEditId] = useState(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    localStorage.setItem('crm.contacts', JSON.stringify(contacts))
  }, [contacts])

  const reset = () => {
    setForm(empty)
    setEditId(null)
  }

  const save = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setContacts(
      editId
        ? contacts.map((c) => (c.id === editId ? { ...form, id: editId } : c))
        : [{ ...form, id: Date.now() }, ...contacts],
    )
    reset()
  }

  const edit = (c) => {
    setForm(c)
    setEditId(c.id)
  }

  const remove = (c) => {
    if (!window.confirm(`${c.name} ko delete karein?`)) return
    setContacts(contacts.filter((x) => x.id !== c.id))
    if (editId === c.id) reset()
  }

  const shown = contacts.filter((c) =>
    [c.name, c.email, c.phone, c.company].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )

  const inputs = [
    ['name', 'Name', 'text'],
    ['email', 'Email', 'email'],
    ['phone', 'Phone', 'tel'],
    ['company', 'Company', 'text'],
  ]

  return (
    <div className="space-y-4">
      <form onSubmit={save} className={`${panel} grid gap-3 sm:grid-cols-2 xl:grid-cols-5`}>
        {inputs.map(([key, label, type]) => (
          <input key={key} type={type} required={key === 'name'} aria-label={label} placeholder={label} className={field}
            value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        ))}
        <div className="flex gap-2">
          <button className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white">
            <Plus size={16} /> {editId ? 'Update' : 'Add contact'}
          </button>
          {editId && <button type="button" onClick={reset} className="rounded-xl border border-slate-200 px-3 text-sm">Cancel</button>}
        </div>
      </form>

      <div className={panel}>
        <label className="mb-4 flex items-center gap-2">
          <Search size={16} className="text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search contacts" className={field} />
        </label>

        {shown.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">{c.name.trim()[0].toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.name}</p>
              <p className="text-slate-500">{c.company}</p>
            </div>
            {c.email && <a href={`mailto:${c.email}`} className="flex items-center gap-1 text-slate-600 hover:text-indigo-600"><Mail size={14} /> {c.email}</a>}
            {c.phone && <a href={`tel:${c.phone}`} className="flex items-center gap-1 text-slate-600 hover:text-indigo-600"><Phone size={14} /> {c.phone}</a>}
            <button onClick={() => edit(c)} aria-label={`Edit ${c.name}`} className="p-2 text-slate-500 hover:text-indigo-600"><Pencil size={16} /></button>
            <button onClick={() => remove(c)} aria-label={`Delete ${c.name}`} className="p-2 text-slate-500 hover:text-rose-600"><Trash2 size={16} /></button>
          </div>
        ))}

        {!shown.length && (
          <p className="py-6 text-center text-sm text-slate-500">
            {contacts.length ? 'Is search se koi contact nahi mila.' : 'Abhi koi contact nahi. Upar form se add karein.'}
          </p>
        )}
      </div>
    </div>
  )
}

export default Contact