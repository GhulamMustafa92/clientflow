import React, { useEffect, useState } from 'react'
import {
  Building2,
  DollarSign,
  Bell,
  Shield,
  Save,
  RotateCcw,
  CheckCircle2,
  Mail,
  Globe,
} from 'lucide-react'

const STORAGE_KEY = 'mycrm_settings_v1'

const DEFAULT_SETTINGS = {
  companyName: 'MyCRM Workspace',
  supportEmail: 'support@mycrm.pk',
  website: 'https://mycrm.pk',
  timezone: 'Asia/Karachi',
  currency: 'USD',
  target: 150000,
  taxRate: 16,
  invoicePrefix: 'INV-',
  emailAlerts: true,
  overdueAlerts: true,
  dailyDigest: false,
  twoFactorAuth: false,
  sessionTimeout: 60,
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

const TABS = [
  { id: 'general', label: 'General', icon: Building2 },
  { id: 'billing', label: 'Sales & Billing', icon: DollarSign },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
]

function Setting({ onSave }) {
  const [tab, setTab] = useState('general')
  const [form, setForm] = useState(() => loadSettings())
  const [savedAt, setSavedAt] = useState('')

  useEffect(() => {
    setForm(loadSettings())
  }, [])

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      target: Math.max(0, Number(form.target) || 0),
      taxRate: Math.max(0, Math.min(100, Number(form.taxRate) || 0)),
      sessionTimeout: Math.max(5, Number(form.sessionTimeout) || 60),
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage quota errors
    }
    setForm(payload)
    onSave?.(payload)
    setSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
  }

  const handleReset = () => {
    setForm(DEFAULT_SETTINGS)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SETTINGS))
    } catch {
      // Ignore storage quota errors
    }
    onSave?.(DEFAULT_SETTINGS)
    setSavedAt('Reset')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">Settings</h2>
          <p className="text-sm text-slate-500">
            Workspace profile, monthly sales quota, billing rules, alerts aur security manage karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedAt && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-[#10B981]">
              <CheckCircle2 size={14} /> Saved ({savedAt})
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw size={15} /> Reset
          </button>
          <button
            type="submit"
            form="mycrm-settings-form"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Save size={15} /> Save Changes
          </button>
        </div>
      </div>

      {/* Layout */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Tabs */}
        <aside className="space-y-1.5 lg:col-span-3">
          {TABS.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-[#EEF2FF] text-[#4F46E5] ring-1 ring-[#4F46E5]/20'
                    : 'bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon size={17} />
                {t.label}
              </button>
            )
          })}
        </aside>

        {/* Form Panel */}
        <form
          id="mycrm-settings-form"
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:col-span-9"
        >
          {tab === 'general' && (
            <div className="space-y-4">
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                General Workspace Settings
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Company / Workspace Name
                  </label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => update('companyName', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Support Email
                  </label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={form.supportEmail}
                      onChange={(e) => update('supportEmail', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Website</label>
                  <div className="relative">
                    <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={form.website}
                      onChange={(e) => update('website', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Timezone</label>
                  <select
                    value={form.timezone}
                    onChange={(e) => update('timezone', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
                    <option value="UTC">UTC</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                    <option value="America/New_York">America/New_York (EST)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {tab === 'billing' && (
            <div className="space-y-4">
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Sales Quota &amp; Billing Preferences
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Monthly Sales Target ($)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.target}
                    onChange={(e) => update('target', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Default Currency
                  </label>
                  <select
                    value={form.currency}
                    onChange={(e) => update('currency', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="PKR">PKR (₨)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Default Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.taxRate}
                    onChange={(e) => update('taxRate', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Invoice Prefix
                  </label>
                  <input
                    type="text"
                    value={form.invoicePrefix}
                    onChange={(e) => update('invoicePrefix', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Notification Preferences
              </h3>
              {[
                [
                  'emailAlerts',
                  'Lead & Deal Email Alerts',
                  'Jab naya lead assign ho ya deal stage change ho to email bhejein.',
                ],
                [
                  'overdueAlerts',
                  'Overdue Invoice & Task Warnings',
                  'Dashboard aur bell icon mein overdue items highlight karein.',
                ],
                [
                  'dailyDigest',
                  'Daily Morning Digest',
                  'Har subah pending tasks aur upcoming meetings ki summary bhejein.',
                ],
              ].map(([key, title, desc]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#111827]">{title}</p>
                    <p className="text-xs text-slate-500">{desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!form[key]}
                    onChange={(e) => update(key, e.target.checked)}
                    className="h-4 w-4 accent-[#4F46E5]"
                  />
                </label>
              ))}
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Security &amp; Session Controls
              </h3>
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4">
                <div>
                  <p className="text-sm font-medium text-[#111827]">Two-Factor Authentication (2FA)</p>
                  <p className="text-xs text-slate-500">
                    Login ke waqt additional verification code lazmi karein.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={!!form.twoFactorAuth}
                  onChange={(e) => update('twoFactorAuth', e.target.checked)}
                  className="h-4 w-4 accent-[#4F46E5]"
                />
              </label>

              <div className="max-w-xs">
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Auto Logout Timeout (minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  value={form.sessionTimeout}
                  onChange={(e) => update('sessionTimeout', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export default Setting