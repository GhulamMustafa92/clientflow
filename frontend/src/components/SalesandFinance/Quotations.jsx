import React, { useEffect, useState } from 'react'

// Sample data: apna data props se bhejein
const sampleCustomers = [{ id: 'c1', name: 'Ali Raza', company: 'Ali Traders', email: 'ali@example.com', phone: '0300-0000000', address: 'Lahore' }]
const sampleDeals = [{ id: 'd1', customerId: 'c1', name: 'Website redesign' }]
const KEY = 'mycrm_quotations'
const INVOICE_KEY = 'mycrm_invoices' // Invoices.jsx wali key

const paisa = (n) => Math.round((Number(n) || 0) * 100)
const money = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`
const day = (add = 0) => { const d = new Date(); d.setDate(d.getDate() + add); return d.toLocaleDateString('en-CA') }
const read = (key) => { try { return JSON.parse(localStorage.getItem(key)) || [] } catch { return [] } }
const nextNumber = (list, prefix) => `${prefix}-${new Date().getFullYear()}-${String(Math.max(0, ...list.map((x) => Number(x.number.split('-')[2]) || 0)) + 1).padStart(4, '0')}`

const calc = (q) => {
  const sub = q.items.reduce((s, i) => s + Math.round(Number(i.qty || 0) * paisa(i.price)), 0)
  const disc = Math.round((sub * Number(q.discount || 0)) / 100)
  const tax = Math.round(((sub - disc) * Number(q.tax || 0)) / 100)
  return { sub: sub / 100, disc: disc / 100, tax: tax / 100, total: (sub - disc + tax) / 100 }
}
const statusOf = (q) => (['Draft', 'Sent'].includes(q.status) && q.validUntil < day() ? 'Expired' : q.status)

const badge = { Draft: 'bg-slate-100 text-slate-600', Sent: 'bg-indigo-50 text-indigo-700', Accepted: 'bg-emerald-100 text-emerald-700', Rejected: 'bg-rose-100 text-rose-700', Expired: 'bg-amber-100 text-amber-800' }
const Badge = ({ s }) => <span className={`rounded-full px-2 py-1 text-xs font-semibold ${badge[s]}`}>{s}</span>
const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600'
const primary = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
const ghost = 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-indigo-50'
const card = 'rounded-xl border border-slate-200 bg-white p-4'
const page = 'min-h-screen space-y-4 bg-slate-50 p-4 text-gray-900 md:p-6'
const Field = ({ label, children }) => <label className="block text-sm font-medium text-slate-600">{label}{children}</label>
const input = (label, value, onChange, props = {}) => <Field label={label}><input className={field} value={value} onChange={(e) => onChange(e.target.value)} {...props} /></Field>

const Totals = ({ q }) => {
  const t = calc(q)
  return (
    <div className="ml-auto w-full max-w-xs text-sm">
      {[['Subtotal', t.sub], ['Discount', -t.disc], ['Tax', t.tax]].map(([l, v]) => <div key={l} className="flex justify-between py-1"><span>{l}</span><span>{money(v)}</span></div>)}
      <div className="flex justify-between border-t-2 border-gray-900 py-2 text-lg font-bold"><span>Total</span><span>{money(t.total)}</span></div>
    </div>
  )
}

function Quotations({ customers = sampleCustomers, deals = sampleDeals }) {
  const [list, setList] = useState(() => read(KEY))
  const [form, setForm] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(list)) }, [list])

  const set = (patch) => setForm((f) => ({ ...f, ...patch }))
  const setItem = (n, patch) => set({ items: form.items.map((it, i) => (i === n ? { ...it, ...patch } : it)) })
  const update = (id, patch) => setList((l) => l.map((q) => (q.id === id ? { ...q, ...patch } : q)))
  const blank = { name: '', description: '', qty: 1, price: 0 }
  const create = () => { setError(''); setForm({ number: nextNumber(list, 'QT'), customerId: '', dealId: '', date: day(), validUntil: day(15), items: [blank], discount: 0, tax: 0, notes: '', status: 'Draft' }) }

  const save = (e) => {
    e.preventDefault()
    if (form.validUntil < form.date) return setError('"Valid until" date quotation date se pehle nahi ho sakti.')
    if (form.items.some((i) => !i.name.trim() || !(Number(i.qty) > 0) || !(Number(i.price) >= 0))) return setError('Har item ka naam, quantity aur sahi price likhein.')
    const q = { ...form, id: form.id || crypto.randomUUID() }
    setList(form.id ? list.map((x) => (x.id === q.id ? q : x)) : [q, ...list])
    setForm(null); setOpenId(q.id)
  }

  const convert = (q) => {
    const invoices = read(INVOICE_KEY)
    const number = nextNumber(invoices, 'INV')
    const { customerId, customer, dealId, items, discount, tax, notes } = q
    const invoice = { id: crypto.randomUUID(), number, customerId, customer, dealId, deal: deals.find((d) => d.id === dealId)?.name || '', date: day(), dueDate: day(15), terms: '15', items, discount, tax, notes, conditions: '', payments: [], state: 'Draft' }
    localStorage.setItem(INVOICE_KEY, JSON.stringify([invoice, ...invoices]))
    update(q.id, { invoiceNumber: number })
  }

  const doc = list.find((q) => q.id === openId)
  if (doc) {
    const s = statusOf(doc)
    const c = doc.customer
    return (
      <div className={page}>
        <style>{`@media print { body * { visibility: hidden } #quote, #quote * { visibility: visible; print-color-adjust: exact; -webkit-print-color-adjust: exact } #quote { position: absolute; inset: 0 0 auto 0; border: 0 } }`}</style>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button className={ghost} onClick={() => setOpenId(null)}>Back</button>
          {!doc.invoiceNumber && <button className={ghost} onClick={() => { setError(''); setForm({ ...doc, status: 'Draft' }); setOpenId(null) }}>Edit quotation</button>}
          {s === 'Draft' && <button className={primary} onClick={() => update(doc.id, { status: 'Sent' })}>Mark as sent</button>}
          {s === 'Sent' && <><button className={primary} onClick={() => update(doc.id, { status: 'Accepted' })}>Mark as accepted</button><button className={ghost} onClick={() => update(doc.id, { status: 'Rejected' })}>Mark as rejected</button></>}
          {s === 'Accepted' && !doc.invoiceNumber && <button className={primary} onClick={() => convert(doc)}>Convert to invoice</button>}
          <button className={ghost} onClick={() => window.print()}>Print / Download PDF</button>
          <a className={ghost} href={`mailto:${c.email || ''}?subject=${encodeURIComponent(`Quotation ${doc.number}`)}&body=${encodeURIComponent(`Total: ${money(calc(doc).total)}\nValid until: ${doc.validUntil}`)}`}>Send by email</a>
          {doc.status === 'Draft' && <button className={ghost} onClick={() => { if (window.confirm('Quotation delete karein?')) { setList(list.filter((q) => q.id !== doc.id)); setOpenId(null) } }}>Delete draft</button>}
        </div>
        {doc.invoiceNumber && <p className="text-sm font-medium text-emerald-700 print:hidden">Draft invoice {doc.invoiceNumber} ban gayi.</p>}
        <div id="quote" className={`${card} mx-auto max-w-3xl space-y-4`}>
          <div className="flex justify-between gap-4 border-b-4 border-indigo-600 pb-4">
            <div><p className="text-xl font-bold">MyCRM</p><h1 className="text-3xl font-bold">Quotation</h1></div>
            <div className="text-right text-sm"><p className="text-lg font-bold">{doc.number}</p><p>Date: {doc.date}</p><p>Valid until: {doc.validUntil}</p><Badge s={s} /></div>
          </div>
          <div className="text-sm"><p className="text-slate-500">Quotation for</p>{[c.name, c.company, c.address, c.email, c.phone].filter(Boolean).map((x) => <p key={x}>{x}</p>)}</div>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left"><th className="py-2">Item</th><th>Qty</th><th>Price</th><th className="text-right">Amount</th></tr></thead>
            <tbody>{doc.items.map((it, n) => <tr key={n} className="border-b border-slate-100"><td className="py-2">{it.name}<p className="text-slate-500">{it.description}</p></td><td>{it.qty}</td><td>{money(it.price)}</td><td className="text-right">{money(Math.round(it.qty * paisa(it.price)) / 100)}</td></tr>)}</tbody>
          </table>
          <Totals q={doc} />
          {doc.notes && <p className="whitespace-pre-wrap text-sm"><b>Notes and terms: </b>{doc.notes}</p>}
        </div>
      </div>
    )
  }

  if (form) {
    return (
      <form onSubmit={save} className={page}>
        <h1 className="text-2xl font-bold">{form.id ? 'Edit' : 'Create'} quotation {form.number}</h1>
        <div className={`${card} grid gap-3 sm:grid-cols-4`}>
          <Field label="Customer"><select required className={field} value={form.customerId} onChange={(e) => set({ customerId: e.target.value, customer: customers.find((c) => c.id === e.target.value), dealId: '' })}><option value="">Select</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
          <Field label="Deal"><select className={field} value={form.dealId} onChange={(e) => set({ dealId: e.target.value })}><option value="">No deal</option>{deals.filter((d) => d.customerId === form.customerId).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
          {input('Date', form.date, (v) => set({ date: v }), { type: 'date', required: true })}
          {input('Valid until', form.validUntil, (v) => set({ validUntil: v }), { type: 'date', required: true })}
        </div>
        <div className={`${card} space-y-2`}>
          {form.items.map((it, n) => (
            <div key={n} className="grid grid-cols-2 items-end gap-2 md:grid-cols-5">
              {input('Item', it.name, (v) => setItem(n, { name: v }))}
              {input('Description', it.description, (v) => setItem(n, { description: v }))}
              {input('Quantity', it.qty, (v) => setItem(n, { qty: v }), { type: 'number', min: 0, step: 'any' })}
              {input('Unit price', it.price, (v) => setItem(n, { price: v }), { type: 'number', min: 0, step: '0.01' })}
              <button type="button" className={ghost} disabled={form.items.length === 1} onClick={() => set({ items: form.items.filter((_, i) => i !== n) })}>Remove</button>
            </div>
          ))}
          <button type="button" className={ghost} onClick={() => set({ items: [...form.items, blank] })}>Add item</button>
        </div>
        <div className={`${card} grid gap-3 sm:grid-cols-2`}>
          {input('Discount (%)', form.discount, (v) => set({ discount: v }), { type: 'number', min: 0, max: 100, step: 'any' })}
          {input('Tax (%)', form.tax, (v) => set({ tax: v }), { type: 'number', min: 0, max: 100, step: 'any' })}
          <Field label="Notes and terms"><textarea className={field} value={form.notes} onChange={(e) => set({ notes: e.target.value })} /></Field>
        </div>
        <Totals q={form} />
        {error && <p role="alert" className="text-sm font-medium text-rose-600">{error}</p>}
        <div className="flex gap-2"><button className={primary}>Save quotation</button><button type="button" className={ghost} onClick={() => setForm(null)}>Cancel</button></div>
      </form>
    )
  }

  const shown = list.filter((q) => `${q.number} ${q.customer.name}`.toLowerCase().includes(query.toLowerCase()) && (!filter || statusOf(q) === filter))

  return (
    <div className={page}>
      <div className="flex justify-between gap-2"><h1 className="text-2xl font-bold">Quotations</h1><button className={primary} onClick={create}>Create quotation</button></div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.keys(badge).map((s) => <button key={s} aria-pressed={filter === s} onClick={() => setFilter(filter === s ? '' : s)} className={`${card} text-left ${filter === s ? 'ring-2 ring-indigo-600' : ''}`}><p className="text-sm text-slate-500">{s}</p><p className="text-xl font-bold">{list.filter((q) => statusOf(q) === s).length}</p></button>)}
      </div>
      <input aria-label="Search quotations" placeholder="Number ya customer search karein" className={`${field} max-w-sm`} value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-indigo-50"><tr>{['Quotation', 'Customer', 'Date', 'Valid until', 'Total', 'Status'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{shown.map((q) => (
            <tr key={q.id} className="border-t border-slate-100">
              <td className="p-3"><button className="font-semibold text-indigo-600 hover:underline" onClick={() => setOpenId(q.id)}>{q.number}</button></td>
              <td className="p-3">{q.customer.name}</td><td className="p-3">{q.date}</td><td className="p-3">{q.validUntil}</td><td className="p-3">{money(calc(q).total)}</td><td className="p-3"><Badge s={statusOf(q)} /></td>
            </tr>
          ))}</tbody>
        </table>
        {!shown.length && <p className="p-6 text-center text-slate-500">{list.length ? 'Koi quotation match nahi hui.' : 'Abhi koi quotation nahi. "Create quotation" dabayein.'}</p>}
      </div>
    </div>
  )
}

export default Quotations