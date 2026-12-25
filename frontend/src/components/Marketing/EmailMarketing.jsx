import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Mail,
  Send,
  Eye,
  MousePointerClick,
  Users,
  Clock,
  CheckCircle2,
  FileText,
  Edit3,
  Trash2,
  Copy,
  X,
} from 'lucide-react'

const INITIAL_EMAILS = [
  {
    id: 1,
    subject: 'Welcome to MyCRM — Quick Setup Guide',
    audience: 'New Signups',
    status: 'Sent',
    recipients: 1240,
    opened: 818,
    clicked: 273,
    bounced: 14,
    sentDate: '2026-12-18',
    sender: 'Ayesha Khan',
    body: 'Hi there, welcome aboard! Here is your 3-step checklist to import leads and set up your sales pipeline.',
  },
  {
    id: 2,
    subject: 'Year-End Offer: Save 20% on Annual Plans',
    audience: 'Active Trial Users',
    status: 'Sent',
    recipients: 680,
    opened: 394,
    clicked: 142,
    bounced: 8,
    sentDate: '2026-12-22',
    sender: 'Bilal Ahmed',
    body: 'Upgrade before December 31 to lock in 20% off your annual subscription with priority onboarding.',
  },
  {
    id: 3,
    subject: 'January Product Update & New Reports',
    audience: 'All Customers',
    status: 'Scheduled',
    recipients: 2150,
    opened: 0,
    clicked: 0,
    bounced: 0,
    sentDate: '2027-01-03',
    sender: 'Zara Tariq',
    body: 'Explore the new conversion funnel charts, team leaderboard, and automated follow-up reminders.',
  },
  {
    id: 4,
    subject: 'We Miss You — Re-engagement Check-in',
    audience: 'Inactive Leads (60d+)',
    status: 'Draft',
    recipients: 410,
    opened: 0,
    clicked: 0,
    bounced: 0,
    sentDate: '',
    sender: 'Hamza Raza',
    body: 'Quick check-in from our team — would you like a 10-minute walkthrough of our latest automation tools?',
  },
]

const AUDIENCES = [
  'All Customers',
  'New Signups',
  'Active Trial Users',
  'Hot Leads',
  'Inactive Leads (60d+)',
]

const STATUSES = ['Draft', 'Scheduled', 'Sent']

const statusStyles = {
  Sent: 'bg-emerald-50 text-[#10B981] border-emerald-200',
  Scheduled: 'bg-[#EEF2FF] text-[#4F46E5] border-indigo-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
}

const EMPTY_FORM = {
  subject: '',
  audience: 'All Customers',
  status: 'Draft',
  recipients: '',
  opened: '',
  clicked: '',
  bounced: '',
  sentDate: '',
  sender: '',
  body: '',
}

function EmailMarketing({ emails: initialData = INITIAL_EMAILS, onChange }) {
  const [emails, setEmails] = useState(initialData)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [audienceFilter, setAudienceFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [previewItem, setPreviewItem] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const syncEmails = (next) => {
    setEmails(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return emails.filter((e) => {
      const matchStatus = statusFilter === 'All' || e.status === statusFilter
      const matchAudience = audienceFilter === 'All' || e.audience === audienceFilter
      const matchQuery =
        !q ||
        e.subject.toLowerCase().includes(q) ||
        e.audience.toLowerCase().includes(q) ||
        (e.sender || '').toLowerCase().includes(q)
      return matchStatus && matchAudience && matchQuery
    })
  }, [emails, query, statusFilter, audienceFilter])

  const kpis = useMemo(() => {
    const sentItems = emails.filter((e) => e.status === 'Sent')
    const totalRecipients = sentItems.reduce((t, e) => t + (Number(e.recipients) || 0), 0)
    const totalOpened = sentItems.reduce((t, e) => t + (Number(e.opened) || 0), 0)
    const totalClicked = sentItems.reduce((t, e) => t + (Number(e.clicked) || 0), 0)
    const openRate = totalRecipients ? Math.round((totalOpened / totalRecipients) * 100) : 0
    const clickRate = totalRecipients ? Math.round((totalClicked / totalRecipients) * 100) : 0
    const scheduledCount = emails.filter((e) => e.status === 'Scheduled').length
    return {
      sentCount: sentItems.length,
      scheduledCount,
      totalRecipients,
      openRate,
      clickRate,
    }
  }, [emails])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      subject: item.subject,
      audience: item.audience,
      status: item.status,
      recipients: String(item.recipients ?? ''),
      opened: String(item.opened ?? ''),
      clicked: String(item.clicked ?? ''),
      bounced: String(item.bounced ?? ''),
      sentDate: item.sentDate || '',
      sender: item.sender || '',
      body: item.body || '',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.subject.trim()) return

    const payload = {
      subject: form.subject.trim(),
      audience: form.audience,
      status: form.status,
      recipients: Math.max(0, Number(form.recipients) || 0),
      opened: Math.max(0, Number(form.opened) || 0),
      clicked: Math.max(0, Number(form.clicked) || 0),
      bounced: Math.max(0, Number(form.bounced) || 0),
      sentDate:
        form.sentDate ||
        (form.status === 'Sent' ? new Date().toISOString().slice(0, 10) : ''),
      sender: form.sender.trim() || 'Marketing Team',
      body: form.body.trim(),
    }

    if (editingId !== null) {
      syncEmails(emails.map((item) => (item.id === editingId ? { ...item, ...payload } : item)))
    } else {
      syncEmails([{ id: Date.now(), ...payload }, ...emails])
    }
    setModalOpen(false)
  }

  const handleDuplicate = (item) => {
    syncEmails([
      {
        ...item,
        id: Date.now(),
        subject: `${item.subject} (Copy)`,
        status: 'Draft',
        opened: 0,
        clicked: 0,
        bounced: 0,
        sentDate: '',
      },
      ...emails,
    ])
  }

  const handleSendNow = (id) => {
    syncEmails(
      emails.map((item) =>
        item.id === id
          ? {
              ...item,
              status: 'Sent',
              sentDate: new Date().toISOString().slice(0, 10),
            }
          : item
      )
    )
  }

  const handleDelete = (id) => {
    syncEmails(emails.filter((item) => item.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Email Marketing</h2>
          <p className="text-sm text-slate-500">
            Email broadcasts, scheduled newsletters, open rate aur click performance track karein.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={16} /> New Email
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Emails Delivered</span>
            <Users size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {kpis.totalRecipients.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">
            {kpis.sentCount} sent · {kpis.scheduledCount} scheduled
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Avg. Open Rate</span>
            <Eye size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981]">{kpis.openRate}%</p>
          <p className="mt-0.5 text-xs text-slate-400">Across sent campaigns</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Avg. Click Rate</span>
            <MousePointerClick size={16} className="text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#06B6D4]">{kpis.clickRate}%</p>
          <p className="mt-0.5 text-xs text-slate-400">Link CTR on delivered</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Campaigns</span>
            <Mail size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{emails.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {emails.filter((e) => e.status === 'Draft').length} drafts pending
          </p>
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
            placeholder="Search subject, audience, or sender..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>

        <select
          value={audienceFilter}
          onChange={(e) => setAudienceFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Audiences</option>
          {AUDIENCES.map((aud) => (
            <option key={aud} value={aud}>
              {aud}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Subject &amp; Sender</th>
                <th className="px-4 py-3">Audience</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Recipients</th>
                <th className="px-4 py-3">Open Rate</th>
                <th className="px-4 py-3">Click Rate</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Koi email campaign nahi mili.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const openPct = item.recipients
                    ? Math.round((item.opened / item.recipients) * 100)
                    : 0
                  const clickPct = item.recipients
                    ? Math.round((item.clicked / item.recipients) * 100)
                    : 0
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#111827]">{item.subject}</p>
                        <p className="text-xs text-slate-500">
                          {item.sender}
                          {item.sentDate ? ` · ${item.sentDate}` : ' · Not sent yet'}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{item.audience}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            statusStyles[item.status] || statusStyles.Draft
                          }`}
                        >
                          {item.status === 'Sent' && <CheckCircle2 size={12} />}
                          {item.status === 'Scheduled' && <Clock size={12} />}
                          {item.status === 'Draft' && <FileText size={12} />}
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#111827]">
                        {Number(item.recipients || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-24">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-[#111827]">{openPct}%</span>
                            <span className="text-slate-400">{item.opened}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#10B981]"
                              style={{ width: `${Math.min(100, openPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-24">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-[#111827]">{clickPct}%</span>
                            <span className="text-slate-400">{item.clicked}</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#06B6D4]"
                              style={{ width: `${Math.min(100, clickPct)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {item.status !== 'Sent' && (
                            <button
                              onClick={() => handleSendNow(item.id)}
                              className="rounded-lg p-1.5 text-[#10B981] hover:bg-emerald-50"
                              title="Send Now"
                            >
                              <Send size={15} />
                            </button>
                          )}
                          <button
                            onClick={() => setPreviewItem(item)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                            title="Preview"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            onClick={() => handleDuplicate(item)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                            title="Duplicate"
                          >
                            <Copy size={15} />
                          </button>
                          <button
                            onClick={() => openEdit(item)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                            title="Edit"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(item.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-[#EF4444]"
                            title="Delete"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#111827]">{previewItem.subject}</h3>
                <p className="text-xs text-slate-500">
                  From: {previewItem.sender} · To: {previewItem.audience}
                </p>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {previewItem.body || 'No email body added yet.'}
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setPreviewItem(null)}
                className="rounded-xl bg-[#EEF2FF] px-4 py-2 text-sm font-medium text-[#4F46E5] hover:bg-indigo-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">
                {editingId !== null ? 'Edit Email Campaign' : 'Compose Email Campaign'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Subject Line *
                </label>
                <input
                  required
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="e.g. Monthly Newsletter — Tips & Updates"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Audience</label>
                  <select
                    value={form.audience}
                    onChange={(e) => setForm({ ...form, audience: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {AUDIENCES.map((aud) => (
                      <option key={aud} value={aud}>
                        {aud}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Sender</label>
                  <input
                    type="text"
                    value={form.sender}
                    onChange={(e) => setForm({ ...form, sender: e.target.value })}
                    placeholder="Team member"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Recipients</label>
                  <input
                    type="number"
                    min="0"
                    value={form.recipients}
                    onChange={(e) => setForm({ ...form, recipients: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Opened</label>
                  <input
                    type="number"
                    min="0"
                    value={form.opened}
                    onChange={(e) => setForm({ ...form, opened: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Clicked</label>
                  <input
                    type="number"
                    min="0"
                    value={form.clicked}
                    onChange={(e) => setForm({ ...form, clicked: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Date</label>
                  <input
                    type="date"
                    value={form.sentDate}
                    onChange={(e) => setForm({ ...form, sentDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Email Body
                </label>
                <textarea
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Write your email message..."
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
                  className="rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save Email
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default EmailMarketing