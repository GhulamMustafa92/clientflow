import React, { useState } from 'react'

const money = (n) => '$' + Math.round(n).toLocaleString()

function SalesPipeline({ deals, setDeals }) {
  // Stages aap ke deals se banti hain; Won aur Lost hamesha aakhir mein
  const [stages] = useState(() => [
    ...new Set(deals.map((d) => d.stage).filter((s) => s !== 'Won' && s !== 'Lost')),
    'Won',
    'Lost',
  ])
  const [over, setOver] = useState(null)

  const move = (id, stage) => setDeals(deals.map((d) => (String(d.id) === String(id) ? { ...d, stage } : d)))

  return (
    <div className="flex gap-4 overflow-x-auto pb-3">
      {stages.map((stage) => {
        const list = deals.filter((d) => d.stage === stage)
        const total = list.reduce((t, d) => t + Number(d.value), 0)
        return (
          <section
            key={stage}
            onDragOver={(e) => { e.preventDefault(); setOver(stage) }}
            onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(null) }}
            onDrop={(e) => { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), stage); setOver(null) }}
            className={`w-72 shrink-0 rounded-2xl border p-3 ${over === stage ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-slate-100'}`}
          >
            <div className="mb-3 flex justify-between text-sm">
              <h3 className={`font-semibold ${stage === 'Won' ? 'text-emerald-600' : stage === 'Lost' ? 'text-rose-600' : ''}`}>{stage} ({list.length})</h3>
              <span className="text-slate-500">{money(total)}</span>
            </div>

            {list.map((d) => (
              <article key={d.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', d.id)} onDragEnd={() => setOver(null)} className="mb-3 cursor-grab rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-sm">
                <p className="font-medium">{d.title}</p>
                <p className="text-slate-500">{d.company}</p>
                <div className="my-2 flex justify-between">
                  <b>{money(d.value)}</b>
                  <span className="text-slate-500">{d.probability}%</span>
                </div>
                <select value={d.stage} onChange={(e) => move(d.id, e.target.value)} aria-label={`Stage of ${d.title}`} className="w-full rounded-lg border border-slate-200 px-2 py-1 text-xs">
                  {stages.map((s) => <option key={s}>{s}</option>)}
                </select>
              </article>
            ))}
            {!list.length && <p className="py-4 text-center text-xs text-slate-400">Deal yahan drag karein</p>}
          </section>
        )
      })}
    </div>
  )
}

export default SalesPipeline