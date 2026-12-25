import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Users,
  Layers,
  Filter,
  TrendingUp,
  Edit3,
  Trash2,
  Eye,
  X,
  CheckCircle2,
  PauseCircle,
  Download,
} from 'lucide-react'

const INITIAL_SEGMENTS = [
  {
    id: 1,
    name: 'High-Value Enterprise',
    description: 'Customers with annual contract value above $10,000 and active renewals.',
    type: 'Dynamic',
    status: 'Active',
    criteria: 'Revenue > $10,000 AND Status = Active',
    customerCount: 48,
    avgValue: 18500,
    totalRevenue: 888000,
    updatedAt: '2026-12-20',
    owner: 'Ayesha Khan',
    color: '#4F46E5',
  },
  {
    id: 2,
    name: 'At-Risk / Inactive (60d+)',
    description: 'Accounts with no login, call, or email activity in the last 60 days.',
    type: 'Dynamic',
    status: 'Active',
    criteria: 'Last Activity > 60 days ago',
    customerCount: 64,
    avgValue: 2400,
    totalRevenue: 153600,
    updatedAt: '2026-12-22',
    owner: 'Bilal Ahmed',
    color: '#EF4444',
  },
  {
    id: 3,
    name: 'Lahore & Punjab SMBs',
    description: 'Small and medium businesses located in Punjab for regional campaigns.',
    type: 'Static',
    status: 'Active',
    criteria: 'Region = Punjab AND Team Size < 50',
    customerCount: 112,
    avgValue: 1650,
    totalRevenue: 184800,
    updatedAt: '2026-12-15',
    owner: 'Zara Tariq',
    color: '#10B981',
  },
  {
    id: 4,
    name: 'VIP Repeat Buyers',
    description: 'Customers who have completed 3 or more paid invoices this year.',
    type: 'Dynamic',
    status: 'Paused',
    criteria: 'Paid Invoices >= 3',
    customerCount: 31,
    avgValue: 6200,
    totalRevenue: 192200,
    updatedAt: '2026-11-28',
    owner: 'Hamza Raza',
    color: '#F59E0B',
  },
]

const TYPES = ['Dynamic', 'Static']
const STATUSES = ['Active', 'Paused']
const COLORS = ['#4F46E5', '#10B981', '#06B6D4', '#F59E0B', '#EF4444', '#8B5CF6']

const EMPTY_FORM = {
  name: '',
  description: '',
  type: 'Dynamic',
  status: 'Active',
  criteria: '',
  customerCount: '',
  avgValue: '',
  owner: '',
  color: '#4F46E5',
}

const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString()

function CustomerSegment({ segments: initialData = INITIAL_SEGMENTS, onChange }) {
  const [segments, setSegments] = useState(initialData)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const syncSegments = (next) => {
    setSegments(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return segments.filter((s) => {
      const matchType = typeFilter === 'All' || s.type === typeFilter
      const matchStatus = statusFilter === 'All' || s.status === statusFilter
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.criteria || '').toLowerCase().includes(q) ||
        (s.owner || '').toLowerCase().includes(q) ||
        (s.description || '').toLowerCase().includes(q)
      return matchType && matchStatus && matchQuery
    })
  }, [segments, query, typeFilter, statusFilter])

  const kpis = useMemo(() => {
    const activeCount = segments.filter((s) => s.status === 'Active').length
    const totalCustomers = segments.reduce((t, s) => t + (Number(s.customerCount) || 0), 0)
    const totalRevenue = segments.reduce((t, s) => t + (Number(s.totalRevenue) || 0), 0)
    const dynamicCount = segments.filter((s) => s.type === 'Dynamic').length
    return { activeCount, totalCustomers, totalRevenue, dynamicCount }
  }, [segments])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (seg) => {
    setEditingId(seg.id)
    setForm({
      name: seg.name,
      description: seg.description || '',
      type: seg.type,
      status: seg.status,
      criteria: seg.criteria || '',
      customerCount: String(seg.customerCount ?? ''),
      avgValue: String(seg.avgValue ?? ''),
      owner: seg.owner || '',
      color: seg.color || '#4F46E5',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    const customerCount = Math.max(0, Number(form.customerCount) || 0)
    const avgValue = Math.max(0, Number(form.avgValue) || 0)

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      type: form.type,
      status: form.status,
      criteria: form.criteria.trim() || 'Manual selection',
      customerCount,
      avgValue,
      totalRevenue: customerCount * avgValue,
      updatedAt: new Date().toISOString().slice(0, 10),
      owner: form.owner.trim() || 'Unassigned',
      color: form.color || '#4F46E5',
    }

    if (editingId !== null) {
      syncSegments(segments.map((s) => (s.id === editingId ? { ...s, ...payload } : s)))
    } else {
      syncSegments([{ id: Date.now(), ...payload }, ...segments])
    }
    setModalOpen(false)
  }

  const toggleStatus = (id) => {
    syncSegments(
      segments.map((s) =>
        s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s
      )
    )
  }

  const handleDelete = (id) => {
    syncSegments(segments.filter((s) => s.id !== id))
  }

  const exportCsv = () => {
    const rows = [
      ['Segment Name', 'Type', 'Status', 'Criteria', 'Customers', 'Avg Value', 'Total Revenue', 'Owner'],
      ...filtered.map((s) => [
        s.name,
        s.type,
        s.status,
        s.criteria,
        s.customerCount,
        s.avgValue,
        s.totalRevenue,
        s.owner,
      ]),
    ]
    const blob = new Blob(
      [rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')],
      { type: 'text/csv;charset=utf-8;' }
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `customer-segments-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Customer Segments</h2>
          <p className="text-sm text-slate-500">
            Targeted groups banayein, dynamic rules set karein aur revenue share track karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download size={15} /> Export CSV
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={16} /> New Segment
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Segments</span>
            <Layers size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{segments.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">
            {kpis.activeCount} active · {kpis.dynamicCount} dynamic
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Segmented Customers</span>
            <Users size={16} className="text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {kpis.totalCustomers.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">Across all groups</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Combined Value</span>
            <TrendingUp size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981]">{money(kpis.totalRevenue)}</p>
          <p className="mt-0.5 text-xs text-slate-400">Estimated segment revenue</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Rule-Based Groups</span>
            <Filter size={16} className="text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{kpis.dynamicCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">Auto-updating audiences</p>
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
            placeholder="Search segment name, rule, or owner..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Types</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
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
                <th className="px-4 py-3">Segment</th>
                <th className="px-4 py-3">Rule / Criteria</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Customers</th>
                <th className="px-4 py-3">Total Revenue</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Koi customer segment nahi mila.
                  </td>
                </tr>
              ) : (
                filtered.map((seg) => (
                  <tr key={seg.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="flex items-start gap-2.5">
                        <span
                          className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: seg.color || '#4F46E5' }}
                        />
                        <div>
                          <p className="font-semibold text-[#111827]">{seg.name}</p>
                          <p className="text-xs text-slate-500">
                            {seg.owner} · Updated {seg.updatedAt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-700">
                        {seg.criteria}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          seg.type === 'Dynamic'
                            ? 'bg-[#EEF2FF] text-[#4F46E5]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {seg.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#111827]">
                      {Number(seg.customerCount || 0).toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-[#10B981]">{money(seg.totalRevenue)}</p>
                      <p className="text-xs text-slate-400">Avg {money(seg.avgValue)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(seg.id)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                          seg.status === 'Active'
                            ? 'border-emerald-200 bg-emerald-50 text-[#10B981]'
                            : 'border-amber-200 bg-amber-50 text-[#F59E0B]'
                        }`}
                        title="Click to toggle status"
                      >
                        {seg.status === 'Active' ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <PauseCircle size={12} />
                        )}
                        {seg.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setViewing(seg)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEdit(seg)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                          title="Edit"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(seg.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-[#EF4444]"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: viewing.color || '#4F46E5' }}
                />
                <h3 className="text-base font-bold text-[#111827]">{viewing.name}</h3>
              </div>
              <button
                onClick={() => setViewing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>
            <p className="mb-4 text-sm text-slate-600">
              {viewing.description || 'No description added.'}
            </p>
            <div className="space-y-2 rounded-xl bg-[#F8FAFC] p-3 text-xs">
              <p>
                <strong className="text-slate-700">Rule:</strong> {viewing.criteria}
              </p>
              <p>
                <strong className="text-slate-700">Customers:</strong>{' '}
                {Number(viewing.customerCount || 0).toLocaleString()}
              </p>
              <p>
                <strong className="text-slate-700">Average Value:</strong> {money(viewing.avgValue)}
              </p>
              <p>
                <strong className="text-slate-700">Total Revenue:</strong>{' '}
                {money(viewing.totalRevenue)}
              </p>
              <p>
                <strong className="text-slate-700">Owner:</strong> {viewing.owner}
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setViewing(null)}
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
                {editingId !== null ? 'Edit Segment' : 'Create Customer Segment'}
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
                  Segment Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Annual SaaS Subscribers"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Criteria / Filter Rule
                </label>
                <input
                  type="text"
                  value={form.criteria}
                  onChange={(e) => setForm({ ...form, criteria: e.target.value })}
                  placeholder="e.g. Plan = Enterprise AND Status = Active"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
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
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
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
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Customers Count
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.customerCount}
                    onChange={(e) => setForm({ ...form, customerCount: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Avg Value ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.avgValue}
                    onChange={(e) => setForm({ ...form, avgValue: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Tag Color</label>
                  <div className="flex items-center gap-1.5 py-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setForm({ ...form, color: c })}
                        className={`h-6 w-6 rounded-full border-2 ${
                          form.color === c ? 'border-[#111827] scale-110' : 'border-transparent'
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short note about this customer segment..."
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
                  Save Segment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerSegment