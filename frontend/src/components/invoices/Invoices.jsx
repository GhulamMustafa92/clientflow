import React, { useEffect, useState } from 'react'

// Sample data: apna data props se bhejein
const sampleCustomers = [{ id: 'c1', name: 'Ali Raza', company: 'Ali Traders', email: 'ali@example.com', phone: '0300-0000000', address: 'Lahore' }]
const sampleDeals = [{ id: 'd1', customerId: 'c1', name: 'Website redesign' }]
const COMPANY = { name: 'MyCRM', info: 'Company address, phone, email' }
const METHODS = ['Cash', 'Bank Transfer', 'Card', 'Easypaisa', 'JazzCash']
const STATUSES = ['Draft', 'Unpaid', 'Partial', 'Paid', 'Overdue', 'Cancelled']
const KEY = 'mycrm_invoices'
const PER_PAGE = 8

const paisa = (n) => Math.round((Number(n) || 0) * 100)
const money = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`
const day = (add = 0, from) => { const d = from ? new Date(`${from}T00:00`) : new Date(); d.setDate(d.getDate() + add); return d.toLocaleDateString('en-CA') }

const calc = (inv) => {
  const sub = inv.items.reduce((s, i) => s + Math.round(Number(i.qty || 0) * paisa(i.price)), 0)
  const disc = Math.round((sub * Number(inv.discount || 0)) / 100)
  const tax = Math.round(((sub - disc) * Number(inv.tax || 0)) / 100)
  const total = sub - disc + tax
  const paid = (inv.payments || []).reduce((s, p) => s + paisa(p.amount), 0)
  return { sub: sub / 100, disc: disc / 100, tax: tax / 100, total: total / 100, paid: paid / 100, balance: (total - paid) / 100 }
}
const statusOf = (inv) => {
  if (inv.state === 'Cancelled' || inv.state === 'Draft') return inv.state
  const t = calc(inv)
  if (t.total > 0 && t.balance <= 0) return 'Paid'
  if (inv.dueDate < day()) return 'Overdue'
  return t.paid > 0 ? 'Partial' : 'Unpaid'
}
const load = () => {
  try {
    // purani invoices ka "paid" ab payment history banta hai
    return (JSON.parse(localStorage.getItem(KEY)) || []).map((i) => ({ ...i, customer: typeof i.customer === "string" ? { name: i.customer } : i.customer, payments: i.payments || (Number(i.paid) > 0 ? [{ amount: Number(i.paid), method: 'Cash', date: i.date, reference: '' }] : []) }))
  } catch { return [] }
}

const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600'
const primary = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
const ghost = 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-indigo-50'
const card = 'rounded-xl border border-slate-200 bg-white p-4'
const page = 'min-h-screen space-y-4 bg-slate-50 p-4 text-gray-900 md:p-6'
const badge = { Draft: 'bg-slate-100 text-slate-600', Unpaid: 'bg-indigo-50 text-indigo-700', Partial: 'bg-amber-100 text-amber-800', Paid: 'bg-emerald-100 text-emerald-700', Overdue: 'bg-rose-100 text-rose-700', Cancelled: 'bg-slate-200 text-slate-500' }
const Badge = ({ s }) => <span className={`rounded-full px-2 py-1 text-xs font-semibold ${badge[s]}`}>{s}</span>
const Field = ({ label, children }) => <label className="block text-sm font-medium text-slate-600">{label}{children}</label>
const input = (label, value, onChange, props = {}) => <Field label={label}><input className={field} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...props} /></Field>

const Summary = ({ inv }) => {
  const t = calc(inv)
  return (
    <div className="ml-auto w-full max-w-xs text-sm">
      {[['Subtotal', t.sub], ['Discount', -t.disc], ['Tax', t.tax], ['Grand total', t.total], ['Paid', t.paid], ['Remaining balance', t.balance]].map(([l, v]) => (
        <div key={l} className={`flex justify-between py-1 ${l === 'Grand total' ? 'border-t-2 border-gray-900 text-lg font-bold' : ''}`}><span>{l}</span><span>{money(v)}</span></div>
      ))}
    </div>
  )
}

export default function Invoices({ customers = sampleCustomers, deals = sampleDeals, onChange }) {
  const [list, setList] = useState(load)
  const [form, setForm] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [preview, setPreview] = useState(false)
  const [pay, setPay] = useState(null)
  const [error, setError] = useState('')
  const [f, setF] = useState({ q: '', status: '', customer: '', from: '', to: '' })
  const [pageNo, setPage] = useState(1)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(list)); onChange?.(list) }, [list])

  const set = (patch) => setForm((x) => ({ ...x, ...patch }))
  const setItem = (n, patch) => set({ items: form.items.map((it, i) => (i === n ? { ...it, ...patch } : it)) })
  const update = (id, patch) => setList((l) => l.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  const blank = { name: '', description: '', qty: 1, price: 0 }

  const create = () => {
    const last = Math.max(0, ...list.map((i) => Number(i.number.split('-')[2]) || 0))
    setError('')
    setForm({ number: `INV-${new Date().getFullYear()}-${String(last + 1).padStart(4, '0')}`, customerId: '', dealId: '', date: day(), dueDate: day(15), terms: '15', items: [blank], discount: 0, tax: 0, notes: '', conditions: '', payments: [] })
  }

  const save = (state) => {
    const t = calc(form)
    if (!form.customerId) return setError('Customer select karein.')
    if (!form.date || !form.dueDate || form.dueDate < form.date) return setError('Dates check karein: due date issue date se pehle nahi ho sakti.')
    if (form.items.some((i) => !i.name.trim() || !(Number(i.qty) > 0) || !(Number(i.price) >= 0))) return setError('Har item ka naam, quantity (0 se zyada) aur sahi price likhein.')
    if ([form.discount, form.tax].some((v) => !(Number(v) >= 0 && Number(v) <= 100))) return setError('Discount aur tax 0 se 100 ke darmiyan hon.')
    if (t.balance < 0) return setError('Total paid amount se kam nahi ho sakta.')
    const inv = { ...form, state, id: form.id || crypto.randomUUID(), deal: deals.find((d) => d.id === form.dealId)?.name || '' }
    setList(form.id ? list.map((i) => (i.id === inv.id ? inv : i)) : [inv, ...list])
    setForm(null); setOpenId(inv.id)
  }

  const recordPayment = (e, inv) => {
    e.preventDefault()
    const ref = pay.reference.trim()
    if (!(paisa(pay.amount) > 0) || paisa(pay.amount) > paisa(calc(inv).balance)) return setError('Amount 0 se zyada aur balance se kam ya barabar ho.')
    if (pay.method !== 'Cash' && !ref) return setError('Reference number likhein.')
    if (ref && list.some((i) => i.payments.some((p) => p.method === pay.method && p.reference === ref))) return setError('Yeh payment pehle se record hai.')
    update(inv.id, { payments: [...inv.payments, { ...pay, amount: paisa(pay.amount) / 100, reference: ref }] })
    setPay(null); setError('')
  }

  const doc = preview ? form : list.find((i) => i.id === openId)
  if (doc) {
    const s = preview ? 'Draft' : statusOf(doc)
    const c = doc.customer || {}
    const mail = `mailto:${c.email || ''}?subject=${encodeURIComponent(`Invoice ${doc.number}`)}&body=${encodeURIComponent(`Total: ${money(calc(doc).total)}\nBalance: ${money(calc(doc).balance)}\nDue date: ${doc.dueDate}`)}`
    return (
      <div className={page}>
        <style>{`@media print { body * { visibility: hidden } #inv, #inv * { visibility: visible; print-color-adjust: exact; -webkit-print-color-adjust: exact } #inv { position: absolute; inset: 0 0 auto 0; border: 0 } }`}</style>
        <div className="flex flex-wrap gap-2 print:hidden">
          <button className={ghost} onClick={() => { setPreview(false); setOpenId(null); setPay(null); setError('') }}>Back</button>
          {!preview && <>
            {s !== 'Cancelled' && <button className={ghost} onClick={() => { setForm(doc); setOpenId(null); setPay(null); setError('') }}>Edit invoice</button>}
            {['Unpaid', 'Partial', 'Overdue'].includes(s) && <button className={primary} onClick={() => { setError(''); setPay({ amount: calc(doc).balance, method: 'Cash', date: day(), reference: '', notes: '' }) }}>Record payment</button>}
            <button className={ghost} onClick={() => window.print()}>Print / Download PDF</button>
            {!['Draft', 'Cancelled'].includes(s) && <a className={ghost} href={mail}>Send by email</a>}
            {s === 'Draft' && <button className={ghost} onClick={() => { if (window.confirm('Draft delete karein?')) { setList(list.filter((i) => i.id !== doc.id)); setOpenId(null) } }}>Delete draft</button>}
            {['Unpaid', 'Overdue'].includes(s) && !doc.payments.length && <button className={ghost} onClick={() => window.confirm('Invoice cancel karein?') && update(doc.id, { state: 'Cancelled' })}>Cancel invoice</button>}
          </>}
        </div>
        {pay && (
          <form onSubmit={(e) => recordPayment(e, doc)} className={`${card} grid gap-3 print:hidden sm:grid-cols-3`}>
            {input('Amount', pay.amount, (v) => setPay({ ...pay, amount: v }), { type: 'number', step: '0.01', min: '0.01' })}
            <Field label="Method"><select className={field} value={pay.method} onChange={(e) => setPay({ ...pay, method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
            {input('Payment date', pay.date, (v) => setPay({ ...pay, date: v }), { type: 'date', required: true })}
            {input('Reference number', pay.reference, (v) => setPay({ ...pay, reference: v }))}
            {input('Notes', pay.notes, (v) => setPay({ ...pay, notes: v }))}
            <button className={`${primary} self-end`}>Save payment</button>
            {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
          </form>
        )}
        <div id="inv" className={`${card} mx-auto max-w-3xl space-y-4`}>
          <div className="flex justify-between gap-4 border-b-4 border-indigo-600 pb-4">
            <div className="flex gap-3"><span className="h-fit rounded-lg bg-indigo-600 px-3 py-2 text-xl font-bold text-white">M</span><div><p className="text-xl font-bold">{COMPANY.name}</p><p className="text-sm">{COMPANY.info}</p></div></div>
            <div className="text-right text-sm"><p className="text-xl font-bold">{doc.number}</p><p>Issue: {doc.date}</p><p>Due: {doc.dueDate}</p><Badge s={s} /></div>
          </div>
          <div className="text-sm"><p className="text-slate-500">Bill to</p><p className="font-semibold">{c.name}</p>{[c.company, c.address, c.email, c.phone].filter(Boolean).map((x) => <p key={x}>{x}</p>)}{doc.dealId && <p>Deal: {deals.find((d) => d.id === doc.dealId)?.name || doc.deal}</p>}</div>
          <table className="w-full text-sm">
            <thead><tr className="border-b text-left"><th className="py-2">Item</th><th>Qty</th><th>Price</th><th className="text-right">Amount</th></tr></thead>
            <tbody>{doc.items.map((it, n) => <tr key={n} className="border-b border-slate-100"><td className="py-2">{it.name}<p className="text-slate-500">{it.description}</p></td><td>{it.qty}</td><td>{money(it.price)}</td><td className="text-right">{money(Math.round(it.qty * paisa(it.price)) / 100)}</td></tr>)}</tbody>
          </table>
          <Summary inv={doc} />
          <div className="text-sm"><h2 className="font-semibold">Payment history</h2>{doc.payments.length ? doc.payments.map((p, n) => <p key={n}>{[p.date, p.method, money(p.amount), p.reference, p.notes].filter(Boolean).join(', ')}</p>) : <p>Koi payment nahi.</p>}</div>
          {doc.notes && <p className="whitespace-pre-wrap text-sm"><b>Notes: </b>{doc.notes}</p>}
          {doc.conditions && <p className="whitespace-pre-wrap text-sm"><b>Terms and conditions: </b>{doc.conditions}</p>}
        </div>
      </div>
    )
  }

  if (form) {
    const c = form.customer
    return (
      <div className={page}>
        <h1 className="text-2xl font-bold">{form.id ? 'Edit' : 'Create'} invoice {form.number}</h1>
        <div className={`${card} grid gap-3 sm:grid-cols-3`}>
          <Field label="Customer"><select className={field} value={form.customerId} onChange={(e) => set({ customerId: e.target.value, customer: customers.find((x) => x.id === e.target.value), dealId: '' })}><option value="">Select</option>{customers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
          <Field label="Related deal"><select className={field} value={form.dealId} onChange={(e) => set({ dealId: e.target.value })}><option value="">No deal</option>{deals.filter((d) => d.customerId === form.customerId).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
          <Field label="Payment terms"><select className={field} value={form.terms} onChange={(e) => set({ terms: e.target.value, ...(e.target.value !== 'custom' && { dueDate: day(Number(e.target.value), form.date) }) })}><option value="0">Due on receipt</option><option value="7">Net 7</option><option value="15">Net 15</option><option value="30">Net 30</option><option value="custom">Custom</option></select></Field>
          {input('Issue date', form.date, (v) => set({ date: v, ...(v && form.terms !== 'custom' && { dueDate: day(Number(form.terms), v) }) }), { type: 'date' })}
          {input('Due date', form.dueDate, (v) => set({ dueDate: v, terms: 'custom' }), { type: 'date' })}
          {c && <p className="text-sm text-slate-600 sm:col-span-3">{[c.name, c.company, c.email, c.phone, c.address].filter(Boolean).join(', ')}</p>}
        </div>
        <div className={`${card} space-y-2`}>
          {form.items.map((it, n) => (
            <div key={n} className="grid grid-cols-2 items-end gap-2 md:grid-cols-6">
              {input('Item', it.name, (v) => setItem(n, { name: v }))}
              {input('Description', it.description, (v) => setItem(n, { description: v }))}
              {input('Quantity', it.qty, (v) => setItem(n, { qty: v }), { type: 'number', min: 0, step: 'any' })}
              {input('Unit price', it.price, (v) => setItem(n, { price: v }), { type: 'number', min: 0, step: '0.01' })}
              <p className="py-2 text-sm font-semibold">{money(Math.round(it.qty * paisa(it.price)) / 100)}</p>
              <button className={ghost} disabled={form.items.length === 1} onClick={() => set({ items: form.items.filter((_, i) => i !== n) })}>Remove</button>
            </div>
          ))}
          <button className={ghost} onClick={() => set({ items: [...form.items, blank] })}>Add item</button>
        </div>
        <div className={`${card} grid gap-3 sm:grid-cols-2`}>
          {input('Discount (%)', form.discount, (v) => set({ discount: v }), { type: 'number', min: 0, max: 100 })}
          {input('Tax (%)', form.tax, (v) => set({ tax: v }), { type: 'number', min: 0, max: 100 })}
          <Field label="Notes"><textarea className={field} value={form.notes || ''} onChange={(e) => set({ notes: e.target.value })} /></Field>
          <Field label="Terms and conditions"><textarea className={field} value={form.conditions || ''} onChange={(e) => set({ conditions: e.target.value })} /></Field>
        </div>
        <Summary inv={form} />
        {error && <p role="alert" className="text-sm font-medium text-rose-600">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button className={primary} onClick={() => save('Final')}>Save invoice</button>
          {(!form.id || form.state === 'Draft') && <button className={ghost} onClick={() => save('Draft')}>Save as draft</button>}
          <button className={ghost} onClick={() => setPreview(true)}>Preview invoice</button>
          <button className={ghost} onClick={() => { setForm(null); setError('') }}>Cancel</button>
        </div>
      </div>
    )
  }

  const live = list.filter((i) => !['Draft', 'Cancelled'].includes(statusOf(i)))
  const sum = (k) => live.reduce((s, i) => s + paisa(calc(i)[k]), 0) / 100
  const count = (s) => list.filter((i) => statusOf(i) === s).length
  const shown = list.filter((i) => `${i.number} ${i.customer?.name || i.customer}`.toLowerCase().includes(f.q.toLowerCase()) && (!f.status || statusOf(i) === f.status) && (!f.customer || i.customerId === f.customer) && (!f.from || i.date >= f.from) && (!f.to || i.date <= f.to))
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE))
  const current = Math.min(pageNo, pages)
  const filter = (patch) => { setF({ ...f, ...patch }); setPage(1) }
  const row = (i) => { const t = calc(i); return [i.number, i.customer?.name || i.customer, i.date, i.dueDate, t.total, t.paid, t.balance, statusOf(i)] }
  const heads = ['Invoice', 'Customer', 'Issue date', 'Due date', 'Total', 'Paid', 'Balance', 'Status']
  const exportCsv = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + [heads, ...shown.map(row)].map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    a.download = 'invoices.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className={page}>
      <div className="flex flex-wrap justify-between gap-2"><h1 className="text-2xl font-bold">Invoices</h1><div className="flex gap-2"><button className={ghost} onClick={exportCsv}>Export CSV</button><button className={primary} onClick={create}>Create invoice</button></div></div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Total invoices', list.length], ['Total invoiced', money(sum('total'))], ['Paid invoices', count('Paid')], ['Unpaid invoices', count('Unpaid')], ['Overdue invoices', count('Overdue')], ['Total collected', money(sum('paid'))], ['Outstanding balance', money(sum('balance'))]].map(([l, v]) => <div key={l} className={card}><p className="text-sm text-slate-500">{l}</p><p className="text-xl font-bold">{v}</p></div>)}
      </div>
      <div className="grid gap-2 sm:grid-cols-5">
        {input('Search', f.q, (v) => filter({ q: v }))}
        <Field label="Status"><select className={field} value={f.status} onChange={(e) => filter({ status: e.target.value })}><option value="">All</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></Field>
        <Field label="Customer"><select className={field} value={f.customer} onChange={(e) => filter({ customer: e.target.value })}><option value="">All</option>{customers.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
        {input('Issued from', f.from, (v) => filter({ from: v }), { type: 'date' })}
        {input('Issued to', f.to, (v) => filter({ to: v }), { type: 'date' })}
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[800px] text-left text-sm">
          <thead className="bg-indigo-50"><tr>{[...heads, 'Actions'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((i) => (
            <tr key={i.id} className="border-t border-slate-100">
              {row(i).map((v, n) => <td key={n} className="p-3">{n === 7 ? <Badge s={v} /> : n > 3 ? money(v) : v}</td>)}
              <td className="p-3"><button className="font-semibold text-indigo-600" onClick={() => setOpenId(i.id)}>View</button></td>
            </tr>
          ))}</tbody>
        </table>
        {!shown.length && <p className="p-6 text-center text-slate-500">Koi invoice nahi mili.</p>}
      </div>
      <div className="flex items-center justify-end gap-3 text-sm"><button className={ghost} disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</button>Page {current} of {pages}<button className={ghost} disabled={current === pages} onClick={() => setPage(current + 1)}>Next</button></div>
    </div>
  )
}