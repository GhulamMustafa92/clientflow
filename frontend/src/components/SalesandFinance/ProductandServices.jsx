import React, { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Package,
  Briefcase,
  CheckCircle2,
  XCircle,
  Edit3,
  Trash2,
  X,
  Tag,
} from 'lucide-react'

const INITIAL_ITEMS = [
  {
    id: 1,
    name: 'CRM Starter Plan',
    type: 'Service',
    category: 'Subscription',
    price: 49,
    billing: 'monthly',
    status: 'Active',
    sku: 'SRV-CRM-01',
    description: 'Core pipeline tracking, email sync, and up to 5 team members.',
  },
  {
    id: 2,
    name: 'Sales Onboarding Workshop',
    type: 'Service',
    category: 'Consulting',
    price: 750,
    billing: 'one-time',
    status: 'Active',
    sku: 'SRV-ONB-02',
    description: '2-week tailored setup, data import, and live team training.',
  },
  {
    id: 3,
    name: 'POS Barcode Scanner Pro',
    type: 'Product',
    category: 'Hardware',
    price: 185,
    billing: 'one-time',
    status: 'Active',
    sku: 'PRD-SCN-03',
    description: 'Wireless 2D scanner compatible with desktop and tablet terminals.',
  },
  {
    id: 4,
    name: 'Priority SLA Add-on',
    type: 'Service',
    category: 'Support',
    price: 199,
    billing: 'monthly',
    status: 'Inactive',
    sku: 'SRV-SLA-04',
    description: '1-hour response time with dedicated Slack channel.',
  },
]

const EMPTY_FORM = {
  name: '',
  type: 'Product',
  category: 'General',
  price: '',
  billing: 'one-time',
  status: 'Active',
  sku: '',
  description: '',
}

const money = (n) => '$' + Number(n || 0).toLocaleString()

function ProductandServices({ items: initialData = INITIAL_ITEMS, onChange }) {
  const [items, setItems] = useState(initialData)
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const syncItems = (next) => {
    setItems(next)
    onChange?.(next)
  }

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchesType = typeFilter === 'All' || item.type === typeFilter
      const matchesStatus = statusFilter === 'All' || item.status === statusFilter
      const q = query.trim().toLowerCase()
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      return matchesType && matchesStatus && matchesQuery
    })
  }, [items, query, typeFilter, statusFilter])

  const stats = useMemo(() => {
    const products = items.filter((i) => i.type === 'Product').length
    const services = items.filter((i) => i.type === 'Service').length
    const active = items.filter((i) => i.status === 'Active').length
    const avgPrice = items.length
      ? items.reduce((sum, i) => sum + Number(i.price || 0), 0) / items.length
      : 0
    return { products, services, active, avgPrice }
  }, [items])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setModalOpen(true)
  }

  const openEdit = (item) => {
    setEditingId(item.id)
    setForm({
      name: item.name,
      type: item.type,
      category: item.category,
      price: String(item.price),
      billing: item.billing,
      status: item.status,
      sku: item.sku,
      description: item.description,
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    const payload = {
      name: form.name.trim(),
      type: form.type,
      category: form.category.trim() || 'General',
      price: Math.max(0, Number(form.price) || 0),
      billing: form.billing,
      status: form.status,
      sku: form.sku.trim() || `ITM-${Date.now().toString().slice(-4)}`,
      description: form.description.trim(),
    }

    if (editingId !== null) {
      syncItems(items.map((it) => (it.id === editingId ? { ...it, ...payload } : it)))
    } else {
      syncItems([{ id: Date.now(), ...payload }, ...items])
    }
    setModalOpen(false)
  }

  const handleDelete = (id) => {
    syncItems(items.filter((it) => it.id !== id))
  }

  const toggleStatus = (id) => {
    syncItems(
      items.map((it) =>
        it.id === id ? { ...it, status: it.status === 'Active' ? 'Inactive' : 'Active' } : it
      )
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Products &amp; Services</h2>
          <p className="text-sm text-slate-500">
            Catalog manage karein, pricing set karein, aur active status update karein.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:opacity-95"
        >
          <Plus size={16} /> Add Item
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Catalog</span>
            <Tag size={16} className="text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{items.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Products</span>
            <Package size={16} className="text-cyan-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.products}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Services</span>
            <Briefcase size={16} className="text-violet-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{stats.services}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Active / Avg Price</span>
            <CheckCircle2 size={16} className="text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.active}{' '}
            <span className="text-sm font-normal text-slate-500">· {money(stats.avgPrice)}</span>
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="relative min-w-[220px] flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, SKU, or category..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">All Types</option>
          <option value="Product">Products</option>
          <option value="Service">Services</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    Koi product ya service nahi mili.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.sku} {item.description ? `· ${item.description}` : ''}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.type === 'Product'
                            ? 'bg-cyan-50 text-cyan-700'
                            : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {item.type === 'Product' ? <Package size={12} /> : <Briefcase size={12} />}
                        {item.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.category}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {money(item.price)}
                      <span className="ml-1 text-xs font-normal text-slate-400">
                        /{item.billing === 'monthly' ? 'mo' : 'once'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(item.id)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          item.status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                        title="Click to toggle status"
                      >
                        {item.status === 'Active' ? (
                          <CheckCircle2 size={12} />
                        ) : (
                          <XCircle size={12} />
                        )}
                        {item.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(item)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-indigo-600"
                          title="Edit"
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete"
                        >
                          <Trash2 size={16} />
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

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId !== null ? 'Edit Item' : 'Add Product / Service'}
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
                <label className="mb-1 block text-xs font-medium text-slate-600">Name *</label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Website Maintenance"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="Product">Product</option>
                    <option value="Service">Service</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Hardware, Consulting..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Billing</label>
                  <select
                    value={form.billing}
                    onChange={(e) => setForm({ ...form, billing: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  >
                    <option value="one-time">One-time</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">SKU</label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="SKU-001"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short details about this product or service..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500"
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
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProductandServices