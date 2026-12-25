import React, { useState } from 'react'
import { Plus, Trash2, ListTodo, CheckCircle2, AlertCircle, Calendar, Clock } from 'lucide-react'

const priorities = { High: 'bg-rose-100 text-rose-600', Medium: 'bg-amber-100 text-amber-600', Low: 'bg-emerald-100 text-emerald-600' }
const emptyForm = { title: '', date: '', time: '', priority: 'Medium' }
const field = 'rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500'
const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD

// Dashboard se tasks/setTasks aayein to wahi use honge, warna apni state
function Task({ tasks: outerTasks, setTasks: setOuterTasks }) {
  const [ownTasks, setOwnTasks] = useState([])
  const tasks = outerTasks ?? ownTasks
  const setTasks = setOuterTasks ?? setOwnTasks
  const [form, setForm] = useState(emptyForm)
  const [filter, setFilter] = useState('All')

  const isOverdue = (t) => !t.done && t.date && t.date < today()
  const filters = {
    All: () => true,
    Pending: (t) => !t.done,
    Completed: (t) => t.done,
    Overdue: isOverdue,
  }
  const stats = [
    ['Pending', ListTodo, 'from-indigo-600 to-violet-500'],
    ['Completed', CheckCircle2, 'from-emerald-500 to-teal-400'],
    ['Overdue', AlertCircle, 'from-rose-500 to-orange-400'],
  ]

  const addTask = (e) => {
    e.preventDefault()
    setTasks([{ ...form, id: crypto.randomUUID(), done: false }, ...tasks])
    setForm(emptyForm)
  }
  const toggle = (id) => setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const visible = tasks.filter(filters[filter])

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([name, Icon, color]) => (
          <div key={name} className={`flex items-center justify-between rounded-2xl bg-gradient-to-br p-5 text-white shadow-lg ${color}`}>
            <div>
              <p className="text-sm text-white/80">{name}</p>
              <p className="text-3xl font-bold">{tasks.filter(filters[name]).length}</p>
            </div>
            <span className="rounded-xl bg-white/20 p-3"><Icon size={22} /></span>
          </div>
        ))}
      </div>

      <form onSubmit={addTask} className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <input required placeholder="New task..." value={form.title} onChange={set('title')} className={`${field} min-w-48 flex-1`} />
        <input required type="date" aria-label="Due date" value={form.date} onChange={set('date')} className={field} />
        <input type="time" aria-label="Time" value={form.time} onChange={set('time')} className={field} />
        <select aria-label="Priority" value={form.priority} onChange={set('priority')} className={field}>
          {Object.keys(priorities).map((p) => <option key={p}>{p}</option>)}
        </select>
        <button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white hover:brightness-110">
          <Plus size={16} /> Add task
        </button>
      </form>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap gap-2">
          {Object.keys(filters).map((name) => (
            <button key={name} onClick={() => setFilter(name)} className={`rounded-full px-4 py-1.5 text-sm ${filter === name ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
              {name}
            </button>
          ))}
        </div>

        {visible.map((t) => (
          <div key={t.id} className="flex items-center gap-3 border-t border-slate-100 py-3">
            <input type="checkbox" aria-label="Mark done" checked={!!t.done} onChange={() => toggle(t.id)} className="h-5 w-5 accent-indigo-600" />
            <div className="min-w-0 flex-1">
              <p className={`break-words text-sm font-medium ${t.done ? 'text-slate-400 line-through' : ''}`}>{t.title}</p>
              <p className={`flex flex-wrap items-center gap-3 text-xs ${isOverdue(t) ? 'text-rose-500' : 'text-slate-400'}`}>
                {t.date && <span className="flex items-center gap-1"><Calendar size={12} /> {t.date}</span>}
                {t.time && <span className="flex items-center gap-1"><Clock size={12} /> {t.time}</span>}
              </p>
            </div>
            {t.priority && <span className={`rounded-full px-3 py-1 text-xs font-medium ${priorities[t.priority]}`}>{t.priority}</span>}
            <button aria-label="Delete task" onClick={() => setTasks(tasks.filter((x) => x.id !== t.id))} className="text-slate-400 hover:text-rose-500">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {!visible.length && <p className="py-10 text-center text-sm text-slate-400">No tasks here</p>}
      </div>
    </div>
  )
}

export default Task