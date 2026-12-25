import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Bell,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Clock,
  UserPlus,
  Receipt,
  Calendar,
  Flame,
  ExternalLink,
  CheckCircle2,
  Filter,
} from 'lucide-react'

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Invoice #INV-1048 is 3 days overdue',
    message: 'Apex Logistics has an unpaid balance of $4,850 due on Dec 22, 2026.',
    category: 'Invoices',
    priority: 'High',
    read: false,
    time: '15 mins ago',
    route: '/invoices',
  },
  {
    id: 2,
    title: 'New hot lead captured from LinkedIn',
    message: 'Tariq Mahmood (Northstar Retail) requested an enterprise demo.',
    category: 'Leads',
    priority: 'Normal',
    read: false,
    time: '1 hour ago',
    route: '/leads',
  },
  {
    id: 3,
    title: 'Follow-up task overdue: Contract review',
    message: 'Assigned to Ayesha Khan · High-value deal ($28,000) closing soon.',
    category: 'Tasks',
    priority: 'High',
    read: false,
    time: '3 hours ago',
    route: '/tasks',
  },
  {
    id: 4,
    title: 'Client discovery meeting scheduled',
    message: 'Zoom call with Lahore MedTech at 11:30 AM PKT tomorrow.',
    category: 'Meetings',
    priority: 'Normal',
    read: true,
    time: 'Yesterday',
    route: '/calendar',
  },
  {
    id: 5,
    title: 'Deal moved to Negotiation stage',
    message: 'CloudPOS Rollout ($16,200 · 75% probability) updated by Bilal Ahmed.',
    category: 'Deals',
    priority: 'Normal',
    read: true,
    time: '2 days ago',
    route: '/pipeline',
  },
]

const CATEGORIES = ['All', 'Invoices', 'Leads', 'Tasks', 'Meetings', 'Deals']

const priorityBadge = {
  High: 'border-rose-200 bg-rose-50 text-[#EF4444]',
  Normal: 'border-indigo-200 bg-[#EEF2FF] text-[#4F46E5]',
}

function CategoryIcon({ category }) {
  switch (category) {
    case 'Invoices':
      return <Receipt size={16} className="text-[#EF4444]" />
    case 'Leads':
      return <UserPlus size={16} className="text-[#06B6D4]" />
    case 'Tasks':
      return <AlertTriangle size={16} className="text-[#F59E0B]" />
    case 'Meetings':
      return <Calendar size={16} className="text-[#10B981]" />
    case 'Deals':
      return <Flame size={16} className="text-[#4F46E5]" />
    default:
      return <Bell size={16} className="text-[#4F46E5]" />
  }
}

function Notifications({ notifications: initialData = INITIAL_NOTIFICATIONS, onChange }) {
  const navigate = useNavigate()
  const [items, setItems] = useState(initialData)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [readFilter, setReadFilter] = useState('All') // All | Unread | Read

  const syncItems = (next) => {
    setItems(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((n) => {
      const matchCat = category === 'All' || n.category === category
      const matchRead =
        readFilter === 'All' ||
        (readFilter === 'Unread' && !n.read) ||
        (readFilter === 'Read' && n.read)
      const matchQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.message.toLowerCase().includes(q) ||
        n.category.toLowerCase().includes(q)
      return matchCat && matchRead && matchQuery
    })
  }, [items, query, category, readFilter])

  const stats = useMemo(() => {
    const unread = items.filter((n) => !n.read).length
    const high = items.filter((n) => n.priority === 'High' && !n.read).length
    return { total: items.length, unread, high }
  }, [items])

  const markAsRead = (id) => {
    syncItems(items.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const toggleRead = (id) => {
    syncItems(items.map((n) => (n.id === id ? { ...n, read: !n.read } : n)))
  }

  const markAllRead = () => {
    syncItems(items.map((n) => ({ ...n, read: true })))
  }

  const deleteItem = (id) => {
    syncItems(items.filter((n) => n.id !== id))
  }

  const clearRead = () => {
    syncItems(items.filter((n) => !n.read))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Notifications &amp; Alerts</h2>
          <p className="text-sm text-slate-500">
            Overdue invoices, new leads, tasks, aur meetings ke alerts manage karein.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={markAllRead}
            disabled={stats.unread === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-3.5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={15} /> Mark All Read
          </button>
          <button
            onClick={clearRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Trash2 size={15} /> Clear Read
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Alerts</span>
            <Bell size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{stats.total}</p>
          <p className="mt-0.5 text-xs text-slate-400">Stored in inbox</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Unread</span>
            <Clock size={16} className="text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F59E0B]">{stats.unread}</p>
          <p className="mt-0.5 text-xs text-slate-400">Needs attention</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>High Priority Unread</span>
            <AlertTriangle size={16} className="text-[#EF4444]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#EF4444]">{stats.high}</p>
          <p className="mt-0.5 text-xs text-slate-400">Overdue &amp; urgent</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search alerts..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Filter size={14} className="text-slate-400" />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex rounded-xl bg-slate-100 p-0.5 text-xs font-medium">
          {['All', 'Unread', 'Read'].map((tab) => (
            <button
              key={tab}
              onClick={() => setReadFilter(tab)}
              className={`rounded-lg px-3 py-1.5 transition ${
                readFilter === tab ? 'bg-white text-[#4F46E5] shadow-sm' : 'text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Notification List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center text-sm text-slate-400">
            Koi notification nahi mili.
          </div>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-4 rounded-2xl border p-4 shadow-sm transition ${
                n.read
                  ? 'border-slate-200/70 bg-white'
                  : 'border-[#4F46E5]/30 bg-[#EEF2FF]/35'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200/70">
                  <CategoryIcon category={n.category} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className={`text-sm ${n.read ? 'font-medium text-slate-700' : 'font-semibold text-[#111827]'}`}>
                      {n.title}
                    </p>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-[#4F46E5]" />}
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        priorityBadge[n.priority] || priorityBadge.Normal
                      }`}
                    >
                      {n.priority}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
                      {n.category}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{n.message}</p>
                  <p className="mt-1.5 text-[11px] text-slate-400">{n.time}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {n.route && (
                  <button
                    onClick={() => {
                      markAsRead(n.id)
                      navigate(n.route)
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#EEF2FF] px-3 py-1.5 text-xs font-medium text-[#4F46E5] hover:bg-indigo-100"
                  >
                    Open <ExternalLink size={12} />
                  </button>
                )}
                <button
                  onClick={() => toggleRead(n.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
                  title={n.read ? 'Mark as unread' : 'Mark as read'}
                >
                  <CheckCircle2 size={13} />
                  {n.read ? 'Unread' : 'Read'}
                </button>
                <button
                  onClick={() => deleteItem(n.id)}
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-[#EF4444]"
                  title="Delete"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Notifications