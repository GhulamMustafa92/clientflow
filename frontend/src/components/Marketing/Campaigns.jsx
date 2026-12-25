import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Megaphone,
  Mail,
  MessageSquare,
  Share2,
  MousePointerClick,
  DollarSign,
  TrendingUp,
  Edit3,
  Trash2,
  Play,
  Pause,
  X,
} from 'lucide-react'

const INITIAL_CAMPAIGNS = [
  {
    id: 1,
    name: 'Q4 Enterprise LinkedIn Outreach',
    channel: 'LinkedIn',
    status: 'Active',
    budget: 4500,
    spent: 2850,
    leads: 64,
    conversions: 11,
    revenue: 33000,
    startDate: '2026-10-01',
    endDate: '2026-12-31',
    owner: 'Ayesha Khan',
    notes: 'Account-based ads targeting SaaS founders and VPs of Sales.',
  },
  {
    id: 2,
    name: 'Year-End Email Retention Drip',
    channel: 'Email',
    status: 'Active',
    budget: 1200,
    spent: 780,
    leads: 92,
    conversions: 19,
    revenue: 18400,
    startDate: '2026-11-15',
    endDate: '2026-12-30',
    owner: 'Bilal Ahmed',
    notes: 'Renewal incentives and annual plan upgrade sequence.',
  },
  {
    id: 3,
    name: 'WhatsApp Demo Follow-Up Blast',
    channel: 'WhatsApp',
    status: 'Paused',
    budget: 900,
    spent: 540,
    leads: 38,
    conversions: 5,
    revenue: 6200,
    startDate: '2026-09-10',
    endDate: '2026-12-15',
    owner: 'Zara Tariq',
    notes: 'Paused pending updated script approval.',
  },
  {
    id: 4,
    name: 'Search Intent Retargeting',
    channel: 'Paid Ads',
    status: 'Completed',
    budget: 3000,
    spent: 2960,
    leads: 81,
    conversions: 14,
    revenue: 24500,
    startDate: '2026-07-01',
    endDate: '2026-09-30',
    owner: 'Hamza Raza',
    notes: 'High-intent pricing page visitors retargeting.',
  },
]

const EMPTY_FORM = {
  name: '',
  channel: 'Email',
  status: 'Draft',
  budget: '',
  spent: '',
  leads: '',
  conversions: '',
  revenue: '',
  startDate: '',
  endDate: '',
  owner: '',
  notes: '',
}

const CHANNELS = ['Email', 'LinkedIn', 'WhatsApp', 'Paid Ads', 'Social', 'Event']
const STATUSES = ['Draft', 'Active', 'Paused', 'Completed']

const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString()

const statusStyles = {
  Active: 'bg-emerald-50 text-[#10B981] border-emerald-200',
  Paused: 'bg-amber-50 text-[#F59E0B] border-amber-200',
  Completed: 'bg-[#EEF2FF] text-[#4F46E5] border-indigo-200',
  Draft: 'bg-slate-100 text-slate-600 border-slate-200',
}

function ChannelIcon({ channel }) {
  switch (channel) {
    case 'Email':
      return <Mail size={14} />
    case 'WhatsApp':
      return <MessageSquare size={14} />
    case 'Paid Ads':
      return <MousePointerClick size={14} />
    case 'Social':
    case 'LinkedIn':
      return <Share2 size={14} />
    default:
      return <Megaphone size={14} />
  }
}

function Campaigns({ campaigns: initialData = INITIAL_CAMPAIGNS, onChange }) {
  const [campaigns, setCampaigns] = useState(initialData)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [channelFilter, setChannelFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const syncCampaigns = (next) => {
    setCampaigns(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return campaigns.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter
      const matchChannel = channelFilter === 'All' || c.channel === channelFilter
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.channel.toLowerCase().includes(q) ||
        (c.owner || '').toLowerCase().includes(q)
      return matchStatus && matchChannel && matchQuery
    })
  }, [campaigns, query, statusFilter, channelFilter])

  const kpis = useMemo(() => {
    const activeCount = campaigns.filter((c) => c.status === 'Active').length
    const totalBudget = campaigns.reduce((t, c) => t + (Number(c.budget) || 0), 0)
    const totalSpent = campaigns.reduce((t, c) => t + (Number(c.spent) || 0), 0)
    const totalLeads = campaigns.reduce((t, c) => t + (Number(c.leads) || 0), 0)
    const totalRevenue = campaigns.reduce((t, c) => t + (Number(c.revenue) || 0), 0)
    const roi = totalSpent ? Math.round(((totalRevenue - totalSpent) / totalSpent) * 100) : 0
    return { activeCount, totalBudget, totalSpent, totalLeads, totalRevenue, roi }
  }, [campaigns])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (c) => {
    setEditingId(c.id)
    setForm({
      name: c.name,
      channel: c.channel,
      status: c.status,
      budget: String(c.budget ?? ''),
      spent: String(c.spent ?? ''),
      leads: String(c.leads ?? ''),
      conversions: String(c.conversions ?? ''),
      revenue: String(c.revenue ?? ''),
      startDate: c.startDate || '',
      endDate: c.endDate || '',
      owner: c.owner || '',
      notes: c.notes || '',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    const payload = {
      name: form.name.trim(),
      channel: form.channel,
      status: form.status,
      budget: Math.max(0, Number(form.budget) || 0),
      spent: Math.max(0, Number(form.spent) || 0),
      leads: Math.max(0, Number(form.leads) || 0),
      conversions: Math.max(0, Number(form.conversions) || 0),
      revenue: Math.max(0, Number(form.revenue) || 0),
      startDate: form.startDate,
      endDate: form.endDate,
      owner: form.owner.trim() || 'Unassigned',
      notes: form.notes.trim(),
    }

    if (editingId !== null) {
      syncCampaigns(campaigns.map((c) => (c.id === editingId ? { ...c, ...payload } : c)))
    } else {
      syncCampaigns([{ id: Date.now(), ...payload }, ...campaigns])
    }
    setModalOpen(false)
  }

  const togglePlayPause = (id) => {
    syncCampaigns(
      campaigns.map((c) => {
        if (c.id !== id) return c
        return { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' }
      })
    )
  }

  const handleDelete = (id) => {
    syncCampaigns(campaigns.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Campaigns</h2>
          <p className="text-sm text-slate-500">
            Marketing campaigns, budget utilization, leads, aur ROI manage karein.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={16} /> New Campaign
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active Campaigns</span>
            <Megaphone size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{kpis.activeCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">of {campaigns.length} total</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Budget / Spent</span>
            <DollarSign size={16} className="text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{money(kpis.totalSpent)}</p>
          <p className="mt-0.5 text-xs text-slate-400">Budget: {money(kpis.totalBudget)}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Generated Leads</span>
            <TrendingUp size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{kpis.totalLeads.toLocaleString()}</p>
          <p className="mt-0.5 text-xs text-slate-400">Revenue: {money(kpis.totalRevenue)}</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Estimated ROI</span>
            <TrendingUp size={16} className="text-[#10B981]" />
          </div>
          <p
            className={`mt-2 text-2xl font-bold ${
              kpis.roi >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'
            }`}
          >
            {kpis.roi}%
          </p>
          <p className="mt-0.5 text-xs text-slate-400">(Revenue - Spent) / Spent</p>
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
            placeholder="Search campaign, channel, or owner..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>

        <select
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Channels</option>
          {CHANNELS.map((ch) => (
            <option key={ch} value={ch}>
              {ch}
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
                <th className="px-4 py-3">Campaign</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Budget Usage</th>
                <th className="px-4 py-3">Leads / Conv.</th>
                <th className="px-4 py-3">Revenue</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Koi campaign nahi mili.
                  </td>
                </tr>
              ) : (
                filtered.map((c) => {
                  const pct = c.budget ? Math.min(100, Math.round((c.spent / c.budget) * 100)) : 0
                  const convRate = c.leads ? Math.round((c.conversions / c.leads) * 100) : 0
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#111827]">{c.name}</p>
                        <p className="text-xs text-slate-500">
                          {c.owner}
                          {c.startDate ? ` · ${c.startDate}` : ''}
                          {c.endDate ? ` → ${c.endDate}` : ''}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          <ChannelIcon channel={c.channel} />
                          {c.channel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            statusStyles[c.status] || statusStyles.Draft
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-36">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-medium text-[#111827]">{money(c.spent)}</span>
                            <span className="text-slate-400">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full bg-[#4F46E5]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="font-semibold text-[#111827]">{c.leads}</span> / {c.conversions}{' '}
                        <span className="text-xs text-slate-400">({convRate}%)</span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#10B981]">{money(c.revenue)}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {(c.status === 'Active' || c.status === 'Paused') && (
                            <button
                              onClick={() => togglePlayPause(c.id)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                              title={c.status === 'Active' ? 'Pause' : 'Resume'}
                            >
                              {c.status === 'Active' ? <Pause size={15} /> : <Play size={15} />}
                            </button>
                          )}
                          <button
                            onClick={() => openEdit(c)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                            title="Edit"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(c.id)}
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

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">
                {editingId !== null ? 'Edit Campaign' : 'New Campaign'}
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
                <label className="mb-1 block text-xs font-medium text-slate-600">Campaign Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. January Webinar Funnel"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Channel</label>
                  <select
                    value={form.channel}
                    onChange={(e) => setForm({ ...form, channel: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {CHANNELS.map((ch) => (
                      <option key={ch} value={ch}>
                        {ch}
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">Owner</label>
                  <input
                    type="text"
                    value={form.owner}
                    onChange={(e) => setForm({ ...form, owner: e.target.value })}
                    placeholder="Team member"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Budget ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.budget}
                    onChange={(e) => setForm({ ...form, budget: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Spent ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.spent}
                    onChange={(e) => setForm({ ...form, spent: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Revenue ($)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.revenue}
                    onChange={(e) => setForm({ ...form, revenue: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Leads</label>
                  <input
                    type="number"
                    min="0"
                    value={form.leads}
                    onChange={(e) => setForm({ ...form, leads: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Conversions</label>
                  <input
                    type="number"
                    min="0"
                    value={form.conversions}
                    onChange={(e) => setForm({ ...form, conversions: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Start Date</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">End Date</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
                  Save Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Campaigns