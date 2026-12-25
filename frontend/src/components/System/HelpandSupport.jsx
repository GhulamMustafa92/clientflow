import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  LifeBuoy,
  BookOpen,
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Send,
  X,
  Mail,
  Phone,
} from 'lucide-react'

const FAQ_ITEMS = [
  {
    id: 1,
    category: 'CRM Basics',
    q: 'Lead ko Customer aur Deal mein kaise convert karein?',
    a: 'Leads page par ja kar kisi bhi lead ke actions mein Convert option chunein. Is se customer record aur open deal pipeline mein create ho jati hai.',
  },
  {
    id: 2,
    category: 'Billing',
    q: 'Revenue Won aur Collected Revenue mein kya farq hai?',
    a: 'Revenue Won closed-won deals ki total value show karta hai, jabke Collected Revenue actual paid aur partial payments ka sum hai.',
  },
  {
    id: 3,
    category: 'Team & RBAC',
    q: 'Kisi member ki permissions kaise limit karein?',
    a: 'Roles & Permissions page par role select karein, module matrix mein view/create/edit/delete/export checkboxes toggle karein, aur Apply Permissions click karein.',
  },
  {
    id: 4,
    category: 'Exports',
    q: 'Dashboard ya segments ka CSV report kaise download karein?',
    a: 'Header ya relevant page par Export / Export CSV button dabayein; browser current filtered records ki CSV file generate kar dega.',
  },
]

const INITIAL_TICKETS = [
  {
    id: 'TKT-104',
    subject: 'CSV import failing on special characters',
    category: 'Data Import',
    priority: 'High',
    status: 'Open',
    requester: 'Ayesha Khan',
    updatedAt: '2 hours ago',
    message: 'UTF-8 Urdu/Arabic names in leads CSV are showing garbled characters during upload.',
  },
  {
    id: 'TKT-103',
    subject: 'Invoice PDF tax line alignment',
    category: 'Billing',
    priority: 'Normal',
    status: 'In Progress',
    requester: 'Bilal Ahmed',
    updatedAt: 'Yesterday',
    message: 'Partial payment note overlaps slightly with total tax on mobile preview.',
  },
  {
    id: 'TKT-102',
    subject: 'Add WhatsApp template variables',
    category: 'Campaigns',
    priority: 'Low',
    status: 'Resolved',
    requester: 'Zara Tariq',
    updatedAt: '3 days ago',
    message: 'Requested dynamic customer name and due date placeholders for follow-ups.',
  },
]

const CATEGORIES = ['General', 'Data Import', 'Billing', 'Campaigns', 'Permissions']
const PRIORITIES = ['Low', 'Normal', 'High']

const statusBadge = {
  Open: 'border-amber-200 bg-amber-50 text-[#F59E0B]',
  'In Progress': 'border-indigo-200 bg-[#EEF2FF] text-[#4F46E5]',
  Resolved: 'border-emerald-200 bg-emerald-50 text-[#10B981]',
}

const priorityBadge = {
  High: 'border-rose-200 bg-rose-50 text-[#EF4444]',
  Normal: 'border-slate-200 bg-slate-100 text-slate-700',
  Low: 'border-cyan-200 bg-cyan-50 text-[#06B6D4]',
}

const EMPTY_TICKET = {
  subject: '',
  category: 'General',
  priority: 'Normal',
  requester: '',
  message: '',
}

function HelpandSupport({ tickets: initialTickets = INITIAL_TICKETS, onChange }) {
  const [tickets, setTickets] = useState(initialTickets)
  const [search, setSearch] = useState('')
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0].id)
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_TICKET)
  const [submittedNotice, setSubmittedNotice] = useState('')

  const syncTickets = (next) => {
    setTickets(next)
    onChange?.(next)
  }

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return FAQ_ITEMS
    return FAQ_ITEMS.filter(
      (f) =>
        f.q.toLowerCase().includes(q) ||
        f.a.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    )
  }, [search])

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tickets.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter
      const matchQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        (t.requester || '').toLowerCase().includes(q)
      return matchStatus && matchQuery
    })
  }, [tickets, search, statusFilter])

  const stats = useMemo(() => {
    const open = tickets.filter((t) => t.status === 'Open').length
    const inProgress = tickets.filter((t) => t.status === 'In Progress').length
    const resolved = tickets.filter((t) => t.status === 'Resolved').length
    return { total: tickets.length, open, inProgress, resolved }
  }, [tickets])

  const handleCreateTicket = (e) => {
    e.preventDefault()
    if (!form.subject.trim()) return

    const newTicket = {
      id: `TKT-${Math.floor(200 + Math.random() * 799)}`,
      subject: form.subject.trim(),
      category: form.category,
      priority: form.priority,
      status: 'Open',
      requester: form.requester.trim() || 'Workspace User',
      updatedAt: 'Just now',
      message: form.message.trim(),
    }

    syncTickets([newTicket, ...tickets])
    setForm(EMPTY_TICKET)
    setModalOpen(false)
    setSubmittedNotice(`Ticket ${newTicket.id} submit ho gaya hai.`)
    setTimeout(() => setSubmittedNotice(''), 3000)
  }

  const cycleStatus = (id) => {
    const order = ['Open', 'In Progress', 'Resolved']
    syncTickets(
      tickets.map((t) => {
        if (t.id !== id) return t
        const nextStatus = order[(order.indexOf(t.status) + 1) % order.length]
        return { ...t, status: nextStatus, updatedAt: 'Just now' }
      })
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Help &amp; Support</h2>
          <p className="text-sm text-slate-500">
            FAQs search karein, support tickets banayein, aur team ke saath direct rabta karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {submittedNotice && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-[#10B981]">
              <CheckCircle2 size={14} /> {submittedNotice}
            </span>
          )}
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={16} /> New Ticket
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Tickets</span>
            <LifeBuoy size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{stats.total}</p>
          <p className="mt-0.5 text-xs text-slate-400">All support requests</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Open</span>
            <AlertTriangle size={16} className="text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#F59E0B]">{stats.open}</p>
          <p className="mt-0.5 text-xs text-slate-400">Awaiting triage</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>In Progress</span>
            <Clock size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#4F46E5]">{stats.inProgress}</p>
          <p className="mt-0.5 text-xs text-slate-400">Being investigated</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Resolved</span>
            <CheckCircle2 size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981]">{stats.resolved}</p>
          <p className="mt-0.5 text-xs text-slate-400">Completed tickets</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
        <Search size={17} className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search FAQs, ticket IDs, or support topics..."
          className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
        />
      </div>

      {/* Main Grid: FAQs + Tickets */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* FAQs */}
        <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <BookOpen size={18} className="text-[#4F46E5]" />
            <h3 className="text-sm font-semibold text-[#111827]">Frequently Asked Questions</h3>
          </div>

          {filteredFaqs.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Koi FAQ match nahi hua.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id
                return (
                  <div key={faq.id} className="py-3">
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-start justify-between gap-3 text-left"
                    >
                      <div>
                        <span className="text-[11px] font-medium text-[#4F46E5]">{faq.category}</span>
                        <p className="text-sm font-semibold text-[#111827]">{faq.q}</p>
                      </div>
                      {isOpen ? (
                        <ChevronUp size={16} className="mt-1 shrink-0 text-slate-400" />
                      ) : (
                        <ChevronDown size={16} className="mt-1 shrink-0 text-slate-400" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="mt-2 rounded-xl bg-[#F8FAFC] p-3 text-xs leading-relaxed text-slate-600">
                        {faq.a}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Direct Contact Card */}
          <div className="mt-4 rounded-xl bg-[#EEF2FF]/70 p-4 text-xs text-slate-700">
            <p className="font-semibold text-[#111827]">Need Priority Assistance?</p>
            <p className="mt-1 flex items-center gap-1.5 text-slate-600">
              <Mail size={13} className="text-[#4F46E5]" /> support@mycrm.pk
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-slate-600">
              <Phone size={13} className="text-[#4F46E5]" /> +92 42 3555 0190 (Mon–Fri, 9am–6pm PKT)
            </p>
          </div>
        </section>

        {/* Tickets */}
        <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-[#4F46E5]" />
              <h3 className="text-sm font-semibold text-[#111827]">Support Tickets</h3>
            </div>
            <div className="flex rounded-xl bg-slate-100 p-0.5 text-xs font-medium">
              {['All', 'Open', 'In Progress', 'Resolved'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    statusFilter === st ? 'bg-white text-[#4F46E5] shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">Koi support ticket nahi mila.</p>
          ) : (
            <div className="space-y-3">
              {filteredTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl border border-slate-200/80 bg-[#F8FAFC]/70 p-4 transition hover:bg-white"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#4F46E5]">{t.id}</span>
                        <h4 className="text-sm font-semibold text-[#111827]">{t.subject}</h4>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                            priorityBadge[t.priority] || priorityBadge.Normal
                          }`}
                        >
                          {t.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{t.message}</p>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {t.category} · {t.requester} · {t.updatedAt}
                      </p>
                    </div>
                    <button
                      onClick={() => cycleStatus(t.id)}
                      className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                        statusBadge[t.status] || statusBadge.Open
                      }`}
                      title="Click to cycle status"
                    >
                      {t.status}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* New Ticket Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">Create Support Ticket</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTicket} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Subject *</label>
                <input
                  required
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Briefly describe your issue..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Requester</label>
                  <input
                    type="text"
                    value={form.requester}
                    onChange={(e) => setForm({ ...form, requester: e.target.value })}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Details</label>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Steps to reproduce, affected record ID, etc."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  <Send size={14} /> Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default HelpandSupport