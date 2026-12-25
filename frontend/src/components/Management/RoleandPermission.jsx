import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Shield,
  Users,
  Lock,
  CheckCircle2,
  Edit3,
  Trash2,
  Copy,
  X,
  RotateCcw,
} from 'lucide-react'

const MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'leads', label: 'Leads' },
  { key: 'deals', label: 'Deals & Pipeline' },
  { key: 'customers', label: 'Customers' },
  { key: 'invoices', label: 'Invoices & Payments' },
  { key: 'campaigns', label: 'Marketing Campaigns' },
  { key: 'reports', label: 'Reports & Export' },
  { key: 'team', label: 'Team & Roles' },
  { key: 'settings', label: 'System Settings' },
]

const ACTIONS = ['view', 'create', 'edit', 'delete', 'export']

const makeMatrix = (preset) => {
  const matrix = {}
  MODULES.forEach((m) => {
    matrix[m.key] = { ...preset }
  })
  return matrix
}

const INITIAL_ROLES = [
  {
    id: 1,
    name: 'Admin',
    description: 'Full tenant access, billing, roles, and destructive actions.',
    isSystem: true,
    membersCount: 2,
    permissions: makeMatrix({
      view: true,
      create: true,
      edit: true,
      delete: true,
      export: true,
    }),
  },
  {
    id: 2,
    name: 'Manager',
    description: 'Manages sales pipeline, team targets, reports, and approvals.',
    isSystem: true,
    membersCount: 3,
    permissions: {
      ...makeMatrix({
        view: true,
        create: true,
        edit: true,
        delete: false,
        export: true,
      }),
      team: { view: true, create: false, edit: false, delete: false, export: false },
      settings: { view: true, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: 3,
    name: 'Sales Rep',
    description: 'Works on assigned leads, deals, tasks, and quotations.',
    isSystem: false,
    membersCount: 8,
    permissions: {
      ...makeMatrix({
        view: false,
        create: false,
        edit: false,
        delete: false,
        export: false,
      }),
      dashboard: { view: true, create: false, edit: false, delete: false, export: false },
      leads: { view: true, create: true, edit: true, delete: false, export: false },
      deals: { view: true, create: true, edit: true, delete: false, export: false },
      customers: { view: true, create: true, edit: true, delete: false, export: false },
      invoices: { view: true, create: false, edit: false, delete: false, export: false },
    },
  },
  {
    id: 4,
    name: 'Marketing',
    description: 'Runs campaigns, email broadcasts, and customer segments.',
    isSystem: false,
    membersCount: 2,
    permissions: {
      ...makeMatrix({
        view: false,
        create: false,
        edit: false,
        delete: false,
        export: false,
      }),
      dashboard: { view: true, create: false, edit: false, delete: false, export: false },
      leads: { view: true, create: true, edit: true, delete: false, export: true },
      customers: { view: true, create: false, edit: false, delete: false, export: true },
      campaigns: { view: true, create: true, edit: true, delete: true, export: true },
      reports: { view: true, create: false, edit: false, delete: false, export: true },
    },
  },
]

const EMPTY_FORM = {
  name: '',
  description: '',
  permissions: makeMatrix({
    view: false,
    create: false,
    edit: false,
    delete: false,
    export: false,
  }),
}

function RoleandPermission({ roles: initialData = INITIAL_ROLES, onChange }) {
  const [roles, setRoles] = useState(initialData)
  const [selectedId, setSelectedId] = useState(initialData[0]?.id ?? null)
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [savedToast, setSavedToast] = useState(false)

  const syncRoles = (next) => {
    setRoles(next)
    onChange?.(next)
  }

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return roles
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q)
    )
  }, [roles, query])

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedId) || roles[0] || null,
    [roles, selectedId]
  )

  const countEnabled = (perms) => {
    let total = 0
    MODULES.forEach((m) => {
      ACTIONS.forEach((a) => {
        if (perms?.[m.key]?.[a]) total += 1
      })
    })
    return total
  }

  const stats = useMemo(() => {
    const totalMembers = roles.reduce((t, r) => t + (Number(r.membersCount) || 0), 0)
    const customRoles = roles.filter((r) => !r.isSystem).length
    const maxPerms = MODULES.length * ACTIONS.length
    return { totalRoles: roles.length, totalMembers, customRoles, maxPerms }
  }, [roles])

  const toggleMatrixCell = (moduleKey, actionKey) => {
    if (!selectedRole) return
    const next = roles.map((r) => {
      if (r.id !== selectedRole.id) return r
      const current = r.permissions?.[moduleKey]?.[actionKey] ?? false
      return {
        ...r,
        permissions: {
          ...r.permissions,
          [moduleKey]: {
            ...(r.permissions?.[moduleKey] || {}),
            [actionKey]: !current,
          },
        },
      }
    })
    syncRoles(next)
  }

  const toggleModuleRow = (moduleKey) => {
    if (!selectedRole) return
    const row = selectedRole.permissions?.[moduleKey] || {}
    const allOn = ACTIONS.every((a) => row[a])
    const next = roles.map((r) => {
      if (r.id !== selectedRole.id) return r
      const updatedRow = {}
      ACTIONS.forEach((a) => {
        updatedRow[a] = !allOn
      })
      return {
        ...r,
        permissions: {
          ...r.permissions,
          [moduleKey]: updatedRow,
        },
      }
    })
    syncRoles(next)
  }

  const handleSaveMatrix = () => {
    onChange?.(roles)
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2000)
  }

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEditMeta = (role) => {
    setEditingId(role.id)
    setForm({
      name: role.name,
      description: role.description || '',
      permissions: role.permissions,
    })
    setModalOpen(true)
  }

  const handleSaveRole = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    if (editingId !== null) {
      syncRoles(
        roles.map((r) =>
          r.id === editingId
            ? { ...r, name: form.name.trim(), description: form.description.trim() }
            : r
        )
      )
    } else {
      const newRole = {
        id: Date.now(),
        name: form.name.trim(),
        description: form.description.trim(),
        isSystem: false,
        membersCount: 0,
        permissions: form.permissions,
      }
      syncRoles([...roles, newRole])
      setSelectedId(newRole.id)
    }
    setModalOpen(false)
  }

  const handleClone = (role) => {
    const cloned = {
      ...role,
      id: Date.now(),
      name: `${role.name} Copy`,
      isSystem: false,
      membersCount: 0,
      permissions: JSON.parse(JSON.stringify(role.permissions || {})),
    }
    syncRoles([...roles, cloned])
    setSelectedId(cloned.id)
  }

  const handleDelete = (id) => {
    const next = roles.filter((r) => r.id !== id)
    syncRoles(next)
    if (selectedId === id) setSelectedId(next[0]?.id ?? null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Roles &amp; Permissions</h2>
          <p className="text-sm text-slate-500">
            Role-based access control (RBAC) manage karein aur module-level permissions set karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedToast && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-[#10B981]">
              <CheckCircle2 size={14} /> Saved
            </span>
          )}
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Plus size={16} /> New Role
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Roles</span>
            <Shield size={16} className="text-[#4F46E5]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{stats.totalRoles}</p>
          <p className="mt-0.5 text-xs text-slate-400">{stats.customRoles} custom roles</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Assigned Users</span>
            <Users size={16} className="text-[#06B6D4]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">{stats.totalMembers}</p>
          <p className="mt-0.5 text-xs text-slate-400">Across all roles</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Permission Matrix</span>
            <Lock size={16} className="text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#111827]">
            {MODULES.length} × {ACTIONS.length}
          </p>
          <p className="mt-0.5 text-xs text-slate-400">{stats.maxPerms} granular scopes</p>
        </div>
      </div>

      {/* Main Split: Roles List + Permission Matrix */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Roles List */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search roles..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div className="space-y-2.5">
            {filteredRoles.map((role) => {
              const active = selectedRole?.id === role.id
              const enabled = countEnabled(role.permissions)
              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedId(role.id)}
                  className={`cursor-pointer rounded-2xl border p-4 transition ${
                    active
                      ? 'border-[#4F46E5] bg-[#EEF2FF]/60 shadow-sm'
                      : 'border-slate-200/80 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-[#111827]">{role.name}</p>
                        {role.isSystem && (
                          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-medium text-slate-700">
                            System
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{role.description}</p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {role.membersCount} users · {enabled}/{stats.maxPerms} perms
                    </span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => openEditMeta(role)}
                        className="rounded-lg p-1 hover:bg-white hover:text-[#4F46E5]"
                        title="Edit Role"
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        onClick={() => handleClone(role)}
                        className="rounded-lg p-1 hover:bg-white hover:text-[#4F46E5]"
                        title="Duplicate Role"
                      >
                        <Copy size={14} />
                      </button>
                      {!role.isSystem && (
                        <button
                          onClick={() => handleDelete(role.id)}
                          className="rounded-lg p-1 hover:bg-rose-50 hover:text-[#EF4444]"
                          title="Delete Role"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Right: Matrix */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-8">
          {!selectedRole ? (
            <p className="py-12 text-center text-sm text-slate-400">Select a role to edit permissions.</p>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-[#111827]">{selectedRole.name} Permissions</h3>
                  <p className="text-xs text-slate-500">{selectedRole.description}</p>
                </div>
                <button
                  onClick={handleSaveMatrix}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  <RotateCcw size={13} /> Apply Permissions
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Module</th>
                      {ACTIONS.map((action) => (
                        <th key={action} className="px-3 py-2.5 text-center capitalize">
                          {action}
                        </th>
                      ))}
                      <th className="py-2.5 pl-3 text-right">All</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {MODULES.map((mod) => {
                      const row = selectedRole.permissions?.[mod.key] || {}
                      const allOn = ACTIONS.every((a) => row[a])
                      return (
                        <tr key={mod.key} className="hover:bg-slate-50/70">
                          <td className="py-3 pr-4 font-medium text-[#111827]">{mod.label}</td>
                          {ACTIONS.map((action) => (
                            <td key={action} className="px-3 py-3 text-center">
                              <input
                                type="checkbox"
                                checked={!!row[action]}
                                onChange={() => toggleMatrixCell(mod.key, action)}
                                className="h-4 w-4 cursor-pointer accent-[#4F46E5]"
                              />
                            </td>
                          ))}
                          <td className="py-3 pl-3 text-right">
                            <button
                              onClick={() => toggleModuleRow(mod.key)}
                              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                                allOn
                                  ? 'bg-[#EEF2FF] text-[#4F46E5]'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {allOn ? 'Clear' : 'Grant'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create / Edit Role Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#111827]">
                {editingId !== null ? 'Edit Role' : 'Create Role'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Role Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Accountant"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What can users in this role access?"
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
                  Save Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default RoleandPermission