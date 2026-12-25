import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Users,
  ShieldCheck,
  UserCheck,
  Trophy,
  Mail,
  Phone,
  Edit3,
  Trash2,
  X,
  CheckCircle2,
  PauseCircle,
} from 'lucide-react'

const INITIAL_MEMBERS = [
  {
    id: 1,
    name: 'Ayesha Khan',
    email: 'ayesha.khan@mycrm.pk',
    phone: '+92 300 4123456',
    role: 'Admin',
    department: 'Sales Leadership',
    status: 'Active',
    target: 60000,
    revenue: 52400,
    dealsWon: 14,
    joinedAt: '2025-02-10',
  },
  {
    id: 2,
    name: 'Bilal Ahmed',
    email: 'bilal.ahmed@mycrm.pk',
    phone: '+92 321 5567890',
    role: 'Manager',
    department: 'Enterprise Sales',
    status: 'Active',
    target: 45000,
    revenue: 38900,
    dealsWon: 9,
    joinedAt: '2025-06-01',
  },
  {
    id: 3,
    name: 'Zara Tariq',
    email: 'zara.tariq@mycrm.pk',
    phone: '+92 333 9988776',
    role: 'Sales Rep',
    department: 'SMB Sales',
    status: 'Active',
    target: 30000,
    revenue: 21500,
    dealsWon: 7,
    joinedAt: '2025-09-14',
  },
  {
    id: 4,
    name: 'Hamza Raza',
    email: 'hamza.raza@mycrm.pk',
    phone: '+92 345 1122334',
    role: 'Support',
    department: 'Customer Success',
    status: 'Inactive',
    target: 20000,
    revenue: 8400,
    dealsWon: 3,
    joinedAt: '2026-01-20',
  },
]

const ROLES = ['Admin', 'Manager', 'Sales Rep', 'Marketing', 'Support']
const STATUSES = ['Active', 'Inactive']

const EMPTY_FORM = {
  name: '',
  email: '',
  phone: '',
  role: 'Sales Rep',
  department: 'Sales',
  status: 'Active',
  target: '',
  revenue: '',
  dealsWon: '',
}

const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString()

const initials = (name) =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'TM'

const roleBadge = {
  Admin: 'bg-[#EEF2FF] text-[#4F46E5] border-indigo-200',
  Manager: 'bg-cyan-50 text-[#06B6D4] border-cyan-200',
  'Sales Rep': 'bg-emerald-50 text-[#10B981] border-emerald-200',
  Marketing: 'bg-amber-50 text-[#F59E0B] border-amber-200',
  Support: 'bg-slate-100 text-slate-600 border-slate-200',
}

function TeamMember({ members: initialData = INITIAL_MEMBERS, onChange }) {
  const [members, setMembers] = useState(initialData)
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const syncMembers = (next) => {
    setMembers(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members.filter((m) => {
      const matchRole = roleFilter === 'All' || m.role === roleFilter
      const matchStatus = statusFilter === 'All' || m.status === statusFilter
      const matchQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.department || '').toLowerCase().includes(q) ||
        (m.role || '').toLowerCase().includes(q)
      return matchRole && matchStatus && matchQuery
    })
  }, [members, query, roleFilter, statusFilter])

  const kpis = useMemo(() => {
    const activeCount = members.filter((m) => m.status === 'Active').length
    const adminCount = members.filter((m) => m.role === 'Admin' || m.role === 'Manager').length
    const totalRevenue = members.reduce((t, m) => t + (Number(m.revenue) || 0), 0)
    const totalTarget = members.reduce((t, m) => t + (Number(m.target) || 0), 0)
    const attainment = totalTarget ? Math.round((totalRevenue / totalTarget) * 100) : 0
    return { activeCount, adminCount, totalRevenue, attainment }
  }, [members])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (m) => {
    setEditingId(m.id)
    setForm({
      name: m.name,
      email: m.email,
      phone: m.phone || '',
      role: m.role,
      department: m.department || '',
      status: m.status,
      target: String(m.target ?? ''),
      revenue: String(m.revenue ?? ''),
      dealsWon: String(m.dealsWon ?? ''),
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim()) return

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      role: form.role,
      department: form.department.trim() || 'Sales',
      status: form.status,
      target: Math.max(0, Number(form.target) || 0),
      revenue: Math.max(0, Number(form.revenue) || 0),
      dealsWon: Math.max(0, Number(form.dealsWon) || 0),
    }

    if (editingId !== null) {
      syncMembers(members.map((m) => (m.id === editingId ? { ...m, ...payload } : m)))
    } else {
      syncMembers([
        {
          id: Date.now(),
          ...payload,
          joinedAt: new Date().toISOString().slice(0, 10),
        },
        ...members,
      ])
    }
    setModalOpen(false)
  }

  const toggleStatus = (id) => {
    syncMembers(
      members.map((m) =>
        m.id === id ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m
      )
    )
  }

  const handleDelete = (id) => {
    syncMembers(members.filter((m) => m.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Team Members</h2>
          <p className="text-sm text-slate-500">
            Users, roles, monthly sales targets aur team performance manage karein.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus size={16} /> Add Member
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Members</span>
            <Users size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{members.length}</p>
          <p className="mt-0.5 text-xs text-slate-400">{kpis.activeCount} active accounts</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Admins &amp; Managers</span>
            <ShieldCheck size={16} className="text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{kpis.adminCount}</p>
          <p className="mt-0.5 text-xs text-slate-400">Elevated permissions</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Team Revenue</span>
            <Trophy size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#10B981]">{money(kpis.totalRevenue)}</p>
          <p className="mt-0.5 text-xs text-slate-400">Combined closed deals</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Quota Attainment</span>
            <UserCheck size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{kpis.attainment}%</p>
          <p className="mt-0.5 text-xs text-slate-400">Overall target progress</p>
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
            placeholder="Search by name, email, role, or department..."
            className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5] focus:bg-white"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-[#4F46E5]"
        >
          <option value="All">All Roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {r}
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
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Target Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                    Koi team member nahi mila.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => {
                  const pct = m.target
                    ? Math.min(100, Math.round((m.revenue / m.target) * 100))
                    : 0
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF2FF] text-xs font-bold text-[#4F46E5]">
                            {initials(m.name)}
                          </span>
                          <div>
                            <p className="font-semibold text-[#111827]">{m.name}</p>
                            <p className="text-xs text-slate-500">
                              {m.department} · Joined {m.joinedAt}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        <p className="flex items-center gap-1.5">
                          <Mail size={12} className="text-slate-400" /> {m.email}
                        </p>
                        {m.phone && (
                          <p className="mt-0.5 flex items-center gap-1.5">
                            <Phone size={12} className="text-slate-400" /> {m.phone}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            roleBadge[m.role] || roleBadge.Support
                          }`}
                        >
                          {m.role}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-40">
                          <div className="mb-1 flex justify-between text-xs">
                            <span className="font-semibold text-[#111827]">{money(m.revenue)}</span>
                            <span className="text-slate-400">{pct}%</span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                backgroundColor: pct >= 80 ? '#10B981' : '#4F46E5',
                              }}
                            />
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-400">
                            {m.dealsWon} won · Target {money(m.target)}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleStatus(m.id)}
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            m.status === 'Active'
                              ? 'border-emerald-200 bg-emerald-50 text-[#10B981]'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                          title="Click to toggle status"
                        >
                          {m.status === 'Active' ? (
                            <CheckCircle2 size={12} />
                          ) : (
                            <PauseCircle size={12} />
                          )}
                          {m.status}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEdit(m)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#4F46E5]"
                            title="Edit"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(m.id)}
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">
                {editingId !== null ? 'Edit Team Member' : 'Add Team Member'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Usman Ali"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Email *</label>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="usman@mycrm.pk"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+92 300 ..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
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
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Department</label>
                <input
                  type="text"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  placeholder="Enterprise Sales, Support..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Monthly Target ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.target}
                    onChange={(e) => setForm({ ...form, target: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Revenue Won ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.revenue}
                    onChange={(e) => setForm({ ...form, revenue: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Deals Won</label>
                  <input
                    type="number"
                    min="0"
                    value={form.dealsWon}
                    onChange={(e) => setForm({ ...form, dealsWon: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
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
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TeamMember