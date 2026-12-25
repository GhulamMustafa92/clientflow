import React, { useState } from 'react'
import { Plus, Trash2, Building2, User, X } from 'lucide-react'

const stages = [
  { name: 'New Lead', color: 'from-slate-500 to-slate-400', probability: 10 },
  { name: 'Qualified', color: 'from-sky-500 to-cyan-400', probability: 30 },
  { name: 'Proposal', color: 'from-indigo-600 to-violet-500', probability: 55 },
  { name: 'Negotiation', color: 'from-amber-500 to-orange-400', probability: 75 },
  { name: 'Won', color: 'from-emerald-500 to-teal-400', probability: 100 },
  { name: 'Lost', color: 'from-rose-500 to-red-400', probability: 0 },
]
const emptyForm = { title: '', company: '', value: '', owner: '' }
const money = (n) => '$' + Math.round(n).toLocaleString()

// Dashboard se deals/setDeals aayein to wahi use honge, warna apni state
export default function Deals({ deals: outerDeals, setDeals: setOuterDeals }) {
  const [ownDeals, setOwnDeals] = useState([])
  const deals = outerDeals ?? ownDeals
  const setDeals = setOuterDeals ?? setOwnDeals
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [dragId, setDragId] = useState(null)

  const move = (id, stage) => {
    const { probability } = stages.find((s) => s.name === stage)
    setDeals(deals.map((d) => (d.id === id ? { ...d, stage, probability } : d)))
  }

  const addDeal = (e) => {
    e.preventDefault()
    setDeals([...deals, { ...form, id: crypto.randomUUID(), value: Number(form.value), stage: 'New Lead', probability: 10 }])
    setForm(emptyForm)
    setOpen(false)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {deals.length} deals · {money(deals.reduce((t, d) => t + d.value, 0))}
        </p>
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-md hover:brightness-110">
          <Plus size={16} /> New deal
        </button>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {stages.map((stage) => {
          const list = deals.filter((d) => d.stage === stage.name)
          return (
            <div
              key={stage.name}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragId !== null && move(dragId, stage.name)}
              className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className={`h-1.5 bg-gradient-to-r ${stage.color}`} />
              <div className="border-b border-slate-100 px-3 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">{stage.name}</p>
                  <span className={`rounded-full bg-gradient-to-r px-2 py-0.5 text-xs font-bold text-white ${stage.color}`}>{list.length}</span>
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900">{money(list.reduce((t, d) => t + d.value, 0))}</p>
              </div>

              <div className="min-h-32 space-y-3 bg-slate-50/70 p-2">
                {!list.length && <p className="rounded-xl border border-dashed border-slate-300 py-8 text-center text-xs text-slate-400">Drop deal here</p>}
                {list.map((d) => (
                  <div
                    key={d.id}
                    draggable
                    onDragStart={() => setDragId(d.id)}
                    onDragEnd={() => setDragId(null)}
                    className="cursor-grab rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-sm transition hover:border-indigo-300 hover:shadow-md"
                  >
                    <div className="flex justify-between gap-2">
                      <p className="min-w-0 break-words font-semibold text-slate-900">{d.title}</p>
                      <button aria-label="Delete deal" onClick={() => setDeals(deals.filter((x) => x.id !== d.id))} className="text-slate-400 hover:text-rose-500"><Trash2 size={15} /></button>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-slate-500"><Building2 size={13} /> {d.company}</p>
                    <p className="flex items-center gap-1 text-slate-500"><User size={13} /> {d.owner}</p>
                    <p className="mt-2 flex items-center justify-between text-base font-bold text-indigo-600">{money(d.value)}<span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs">{d.probability}%</span></p>
                    <select aria-label="Stage" value={d.stage} onChange={(e) => move(d.id, e.target.value)} className="mt-2 w-full rounded-lg border border-slate-200 p-1 text-xs">
                      {stages.map((s) => <option key={s.name}>{s.name}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form onSubmit={addDeal} className="flex w-full max-w-sm flex-col gap-3 rounded-2xl bg-white p-6">
            <h3 className="flex justify-between text-lg font-bold">New deal
              <button type="button" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
            </h3>
            {Object.keys(emptyForm).map((key) => (
              <input
                key={key}
                required
                type={key === 'value' ? 'number' : 'text'}
                min="0"
                placeholder={key[0].toUpperCase() + key.slice(1)}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            ))}
            <button className="rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 py-2 text-sm font-medium text-white">Save deal</button>
          </form>
        </div>
      )}
    </div>
  )
}