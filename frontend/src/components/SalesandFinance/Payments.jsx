import React, { useState } from 'react'

const KEY = 'mycrm_invoices' // Invoices.jsx wali key: payment invoice ke andar save hoti hai
const METHODS = ['Cash', 'Bank Transfer', 'Card', 'Easypaisa', 'JazzCash']

const paisa = (n) => Math.round((Number(n) || 0) * 100)
const money = (n) => `Rs ${Number(n || 0).toLocaleString('en-PK', { maximumFractionDigits: 2 })}`
const today = () => new Date().toLocaleDateString('en-CA')
const load = () => {
  try {
    return (JSON.parse(localStorage.getItem(KEY)) || []).map((i) => ({ ...i, customer: typeof i.customer === 'string' ? { name: i.customer } : i.customer, payments: i.payments || (Number(i.paid) > 0 ? [{ amount: Number(i.paid), method: 'Cash', date: i.date, reference: '' }] : []) }))
  } catch { return [] }
}
const balanceOf = (inv) => {
  const sub = inv.items.reduce((s, i) => s + Math.round(Number(i.qty || 0) * paisa(i.price)), 0)
  const after = sub - Math.round((sub * Number(inv.discount || 0)) / 100)
  const total = after + Math.round((after * Number(inv.tax || 0)) / 100)
  return (total - inv.payments.reduce((s, p) => s + paisa(p.amount), 0)) / 100
}

const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-600'
const primary = 'rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700'
const ghost = 'rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-gray-900 hover:bg-indigo-50'
const card = 'rounded-xl border border-slate-200 bg-white p-4'
const page = 'min-h-screen space-y-4 bg-slate-50 p-4 text-gray-900 md:p-6'
const Field = ({ label, children }) => <label className="block text-sm font-medium text-slate-600">{label}{children}</label>

function Payments() {
  const [invoices, setInvoices] = useState(load)
  const [form, setForm] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [f, setF] = useState({ q: '', method: '', from: '', to: '' })
  const [error, setError] = useState('')

  const all = invoices.flatMap((inv) => inv.payments.map((p, n) => ({ ...p, key: `${inv.id}-${n}`, receiptNo: `${inv.number}/${n + 1}`, invoice: inv.number, customer: inv.customer?.name || '' })))
    .sort((a, b) => b.date.localeCompare(a.date))
  const shown = all.filter((p) => `${p.invoice} ${p.customer} ${p.reference}`.toLowerCase().includes(f.q.toLowerCase()) && (!f.method || p.method === f.method) && (!f.from || p.date >= f.from) && (!f.to || p.date <= f.to))
  const open = invoices.filter((i) => !['Draft', 'Cancelled'].includes(i.state) && balanceOf(i) > 0)
  const sum = (rows) => rows.reduce((s, p) => s + paisa(p.amount), 0) / 100

  const save = (e) => {
    e.preventDefault()
    const fresh = load()
    const inv = fresh.find((i) => i.id === form.invoiceId)
    const reference = form.reference.trim()
    if (!inv) return setError('Invoice select karein.')
    if (!(paisa(form.amount) > 0) || paisa(form.amount) > paisa(balanceOf(inv))) return setError('Amount 0 se zyada aur balance se kam ya barabar ho.')
    if (form.method !== 'Cash' && !reference) return setError('Reference number likhein.')
    if (reference && fresh.some((i) => i.payments.some((p) => p.method === form.method && p.reference === reference))) return setError('Yeh payment pehle se record hai.')
    const { invoiceId, ...payment } = form
    inv.payments.push({ ...payment, amount: paisa(form.amount) / 100, reference })
    localStorage.setItem(KEY, JSON.stringify(fresh))
    setInvoices(fresh); setForm(null)
  }

  const exportCsv = () => {
    const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
    const rows = [['Receipt', 'Date', 'Invoice', 'Customer', 'Method', 'Reference', 'Amount'], ...shown.map((p) => [p.receiptNo, p.date, p.invoice, p.customer, p.method, p.reference, p.amount])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\n')], { type: 'text/csv' }))
    a.download = 'payments.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  if (receipt) {
    return (
      <div className={page}>
        <style>{`@media print { body * { visibility: hidden } #receipt, #receipt * { visibility: visible } #receipt { position: absolute; inset: 0 0 auto 0; border: 0 } }`}</style>
        <div className="flex gap-2 print:hidden"><button className={ghost} onClick={() => setReceipt(null)}>Back</button><button className={primary} onClick={() => window.print()}>Print / Download PDF</button></div>
        <div id="receipt" className={`${card} mx-auto max-w-md`}>
          <p className="font-bold">MyCRM</p><h1 className="mb-4 border-b-4 border-indigo-600 pb-2 text-2xl font-bold">Payment receipt</h1>
          {[['Receipt', receipt.receiptNo], ['Date', receipt.date], ['Customer', receipt.customer], ['Invoice', receipt.invoice], ['Method', receipt.method], ['Reference', receipt.reference || 'None'], ['Notes', receipt.notes || 'None']].map(([l, v]) => <div key={l} className="flex justify-between gap-4 py-1 text-sm"><span className="text-slate-500">{l}</span><span>{v}</span></div>)}
          <div className="mt-3 flex justify-between border-t-2 border-gray-900 pt-2 text-lg font-bold"><span>Amount received</span><span>{money(receipt.amount)}</span></div>
        </div>
      </div>
    )
  }

  const month = today().slice(0, 7)
  return (
    <div className={page}>
      <div className="flex flex-wrap justify-between gap-2"><h1 className="text-2xl font-bold">Payments</h1><div className="flex gap-2"><button className={ghost} onClick={exportCsv}>Export CSV</button><button className={primary} onClick={() => { setError(''); setForm({ invoiceId: '', amount: '', method: 'Cash', date: today(), reference: '', notes: '' }) }}>Record payment</button></div></div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[['Total collected', money(sum(all))], ['Collected this month', money(sum(all.filter((p) => p.date.startsWith(month))))], ['Outstanding balance', money(open.reduce((s, i) => s + paisa(balanceOf(i)), 0) / 100)]].map(([l, v]) => <div key={l} className={card}><p className="text-sm text-slate-500">{l}</p><p className="text-xl font-bold">{v}</p></div>)}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {METHODS.map((m) => <button key={m} aria-pressed={f.method === m} onClick={() => setF({ ...f, method: f.method === m ? '' : m })} className={`${card} text-left ${f.method === m ? 'ring-2 ring-indigo-600' : ''}`}><p className="text-sm text-slate-500">{m}</p><p className="font-bold">{money(sum(all.filter((p) => p.method === m)))}</p></button>)}
      </div>

      {form && (
        <form onSubmit={save} className={`${card} grid gap-3 sm:grid-cols-3`}>
          <Field label="Invoice"><select required className={field} value={form.invoiceId} onChange={(e) => { const inv = open.find((i) => i.id === e.target.value); setForm({ ...form, invoiceId: e.target.value, amount: inv ? balanceOf(inv) : '' }) }}><option value="">{open.length ? 'Select' : 'Koi unpaid invoice nahi'}</option>{open.map((i) => <option key={i.id} value={i.id}>{i.number}, {i.customer?.name}, balance {money(balanceOf(i))}</option>)}</select></Field>
          <Field label="Amount"><input required type="number" min="0.01" step="0.01" className={field} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} /></Field>
          <Field label="Method"><select className={field} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
          <Field label="Payment date"><input required type="date" max={today()} className={field} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></Field>
          <Field label="Reference number"><input className={field} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></Field>
          <Field label="Notes"><input className={field} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          {error && <p role="alert" className="text-sm text-rose-600 sm:col-span-3">{error}</p>}
          <div className="flex gap-2"><button className={primary}>Save payment</button><button type="button" className={ghost} onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {[['Search', 'q', 'search'], ['From', 'from', 'date'], ['To', 'to', 'date']].map(([l, k, type]) => <Field key={k} label={l}><input type={type} className={field} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>)}
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="bg-indigo-50"><tr>{['Date', 'Invoice', 'Customer', 'Method', 'Reference', 'Amount', 'Actions'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
          <tbody>{shown.map((p) => <tr key={p.key} className="border-t border-slate-100">{[p.date, p.invoice, p.customer, p.method, p.reference || 'None', money(p.amount)].map((v, n) => <td key={n} className="p-3">{v}</td>)}<td className="p-3"><button className="font-semibold text-indigo-600" onClick={() => setReceipt(p)}>Receipt</button></td></tr>)}</tbody>
        </table>
        {!shown.length && <p className="p-6 text-center text-slate-500">{all.length ? 'Koi payment match nahi hui.' : 'Abhi koi payment record nahi.'}</p>}
      </div>
    </div>
  )
}

export default Payments