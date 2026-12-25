import React from 'react'
import { Download, Printer, DollarSign, Target, UserPlus, CheckCircle2 } from 'lucide-react'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const stages = ['New Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']
const colors = ['#6366f1', '#06b6d4', '#8b5cf6', '#10b981', '#f43f5e']
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const money = (n) => '$' + Math.round(n).toLocaleString()
const sum = (list) => list.reduce((t, d) => t + d.value, 0)

function Report({ deals = [], leads = [], tasks = [], revenue = [] }) {
  const won = deals.filter((d) => d.stage === 'Won')
  const closed = deals.filter((d) => d.stage === 'Won' || d.stage === 'Lost')

  const cards = [
    ['Revenue won', money(sum(won)), DollarSign, 'from-indigo-600 to-violet-500'],
    ['Conversion rate', `${closed.length ? Math.round((won.length / closed.length) * 100) : 0}%`, Target, 'from-sky-500 to-cyan-400'],
    ['Total leads', leads.length, UserPlus, 'from-emerald-500 to-teal-400'],
    ['Tasks done', `${tasks.filter((t) => t.done).length}/${tasks.length}`, CheckCircle2, 'from-amber-500 to-orange-400'],
  ]
  const byStage = stages.map((stage) => ({ stage, value: sum(deals.filter((d) => d.stage === stage)) }))
  const byStatus = ['New', 'Contacted', 'Proposal', 'Won', 'Lost']
    .map((name, i) => ({ name, value: leads.filter((l) => l.status === name).length, color: colors[i] }))
    .filter((s) => s.value)
  const team = [...new Set(deals.map((d) => d.owner))].map((owner) => {
    const own = deals.filter((d) => d.owner === owner)
    const ownWon = own.filter((d) => d.stage === 'Won')
    return { owner, deals: own.length, won: ownWon.length, value: sum(ownWon) }
  })

  const exportCsv = () => {
    const rows = [['Owner', 'Deals', 'Won', 'Revenue'], ...team.map((t) => [t.owner, t.deals, t.won, t.value])]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')], { type: 'text/csv' }))
    a.download = 'sales-report.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-5">
      <div className="flex justify-end gap-2 print:hidden">
        <button onClick={exportCsv} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm"><Download size={16} /> CSV</button>
        <button onClick={() => window.print()} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white"><Printer size={16} /> Print / PDF</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([title, value, Icon, color]) => (
          <div key={title} className={`rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg ${color}`}>
            <div className="flex items-center justify-between text-sm text-white/80">{title}<Icon size={20} /></div>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className={`${panel} lg:col-span-2`}>
          <h3 className="mb-3 font-semibold">Monthly revenue</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={revenue}>
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} tickFormatter={(v) => `$${v / 1000}K`} />
              <Tooltip formatter={money} />
              <Legend />
              <Bar dataKey="won" fill="#6366f1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="collected" fill="#10b981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={panel}>
          <h3 className="mb-3 font-semibold">Deal value by stage</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={byStage} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="stage" width={90} fontSize={12} />
              <Tooltip formatter={money} />
              <Bar dataKey="value" fill="#06b6d4" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className={panel}>
          <h3 className="mb-3 font-semibold">Leads by status</h3>
          {byStatus.length ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={byStatus} dataKey="value" innerRadius={55} outerRadius={85}>
                  {byStatus.map((s) => <Cell key={s.name} fill={s.color} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="py-24 text-center text-sm text-slate-400">No leads yet</p>
          )}
        </section>
      </div>

      <section className={panel}>
        <h3 className="mb-3 font-semibold">Team performance</h3>
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>{['Owner', 'Deals', 'Won', 'Revenue'].map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {team.map((t) => (
              <tr key={t.owner} className="border-t border-slate-100">
                <td className="p-2 font-medium">{t.owner}</td>
                <td className="p-2">{t.deals}</td>
                <td className="p-2">{t.won}</td>
                <td className="p-2 font-semibold text-indigo-600">{money(t.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

export default Report