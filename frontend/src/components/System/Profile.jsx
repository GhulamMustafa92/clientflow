import React, { useEffect, useMemo, useState } from 'react'
import {
  User,
  Mail,
  Phone,
  Building2,
  MapPin,
  Globe,
  Shield,
  Lock,
  Bell,
  KeyRound,
  Monitor,
  Save,
  CheckCircle2,
  Camera,
  LogOut,
  Trash2,
  Briefcase,
  Target,
  Activity,
} from 'lucide-react'

const PROFILE_STORAGE_KEY = 'mycrm_user_profile_v1'

const DEFAULT_PROFILE = {
  fullName: 'Ayesha Khan',
  jobTitle: 'Head of Sales & CRM',
  email: 'ayesha.khan@mycrm.pk',
  phone: '+92 300 4123456',
  department: 'Sales Leadership',
  role: 'Admin',
  company: 'MyCRM Workspace',
  location: 'Allama Iqbal Town, Lahore, Pakistan',
  timezone: 'Asia/Karachi',
  language: 'English',
  website: 'https://mycrm.pk',
  bio: 'Managing revenue operations, enterprise pipeline, team quotas, and customer retention across Pakistan.',
  avatarUrl: '',
  monthlyTarget: 60000,
  revenueWon: 52400,
  dealsClosed: 14,
  leadsAssigned: 48,
  twoFactorEnabled: true,
  loginAlerts: true,
  emailNotifications: true,
  taskReminders: true,
  dealUpdates: true,
  weeklyDigest: false,
  signature: 'Best regards,\nAyesha Khan\nHead of Sales · MyCRM',
}

const SESSIONS = [
  {
    id: 1,
    device: 'Chrome on Windows 11',
    location: 'Lahore, Pakistan',
    ip: '119.152.xx.xx',
    lastActive: 'Active now',
    current: true,
  },
  {
    id: 2,
    device: 'Safari on iPhone 16',
    location: 'Lahore, Pakistan',
    ip: '119.155.xx.xx',
    lastActive: '2 hours ago',
    current: false,
  },
]

const ACTIVITY_LOG = [
  { id: 1, text: 'Updated monthly sales quota target in Settings', time: 'Today, 04:15 PM' },
  { id: 2, text: 'Exported deals CSV report from Dashboard', time: 'Yesterday, 06:40 PM' },
  { id: 3, text: 'Modified permissions for Sales Rep role', time: 'Dec 22, 2026' },
]

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (!raw) return DEFAULT_PROFILE
    return { ...DEFAULT_PROFILE, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_PROFILE
  }
}

const initials = (name) =>
  String(name || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'AK'

const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString()

const TABS = [
  { id: 'overview', label: 'Personal Info', icon: User },
  { id: 'security', label: 'Password & Security', icon: Shield },
  { id: 'preferences', label: 'Notifications & Signature', icon: Bell },
  { id: 'sessions', label: 'Sessions & Activity', icon: Monitor },
]

function Profile({ user: initialUser, onSave, onLogout }) {
  const [tab, setTab] = useState('overview')
  const [profile, setProfile] = useState(() => ({
    ...loadProfile(),
    ...(initialUser || {}),
  }))
  const [sessions, setSessions] = useState(SESSIONS)
  const [savedMsg, setSavedMsg] = useState('')
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' })

  useEffect(() => {
    if (initialUser) {
      setProfile((prev) => ({ ...prev, ...initialUser }))
    }
  }, [initialUser])

  const quotaPct = useMemo(() => {
    const target = Number(profile.monthlyTarget) || 0
    const won = Number(profile.revenueWon) || 0
    return target ? Math.min(100, Math.round((won / target) * 100)) : 0
  }, [profile.monthlyTarget, profile.revenueWon])

  const updateField = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      updateField('avatarUrl', String(reader.result || ''))
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = (e) => {
    e.preventDefault()
    const payload = {
      ...profile,
      fullName: profile.fullName.trim() || 'User',
      email: profile.email.trim(),
      monthlyTarget: Math.max(0, Number(profile.monthlyTarget) || 0),
    }
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Ignore storage errors
    }
    setProfile(payload)
    onSave?.(payload)
    setSavedMsg('Profile saved')
    setTimeout(() => setSavedMsg(''), 2500)
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setPasswordMsg({ type: 'error', text: 'Current aur new password dono zaroori hain.' })
      return
    }
    if (passwordForm.newPassword.length < 8) {
      setPasswordMsg({ type: 'error', text: 'New password kam az kam 8 characters ka ho.' })
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New password aur confirm password match nahi kar rahe.' })
      return
    }
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordMsg({ type: 'success', text: 'Password successfully update ho gaya hai.' })
  }

  const revokeSession = (id) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#111827]">My Profile</h2>
          <p className="text-sm text-slate-500">
            Account details, security, email signature, aur active sessions manage karein.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {savedMsg && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-[#10B981]">
              <CheckCircle2 size={14} /> {savedMsg}
            </span>
          )}
          <button
            type="submit"
            form="mycrm-profile-form"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#4F46E5] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Save size={15} /> Save Profile
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-medium text-[#EF4444] hover:bg-rose-100"
            >
              <LogOut size={15} /> Logout
            </button>
          )}
        </div>
      </div>

      {/* Profile Banner Card */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="h-20 w-20 rounded-2xl object-cover ring-2 ring-[#EEF2FF]"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#06B6D4] text-2xl font-bold text-white shadow-sm">
                  {initials(profile.fullName)}
                </div>
              )}
              <label
                className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm hover:text-[#4F46E5]"
                title="Upload avatar"
              >
                <Camera size={14} />
                <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
              </label>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold text-[#111827]">{profile.fullName}</h3>
                <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-semibold text-[#4F46E5]">
                  {profile.role}
                </span>
              </div>
              <p className="text-sm text-slate-500">
                {profile.jobTitle} · {profile.department}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Mail size={12} /> {profile.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={12} /> {profile.location}
                </span>
              </p>
            </div>
          </div>

          {/* Quick Quota Summary */}
          <div className="w-full max-w-xs rounded-2xl bg-[#F8FAFC] p-4 ring-1 ring-slate-200/70">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                <Target size={14} className="text-[#4F46E5]" /> Monthly Quota
              </span>
              <span className="font-bold text-[#4F46E5]">{quotaPct}%</span>
            </div>
            <p className="mt-1 text-lg font-bold text-[#111827]">
              {money(profile.revenueWon)}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {money(profile.monthlyTarget)}
              </span>
            </p>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-[#10B981] transition-all"
                style={{ width: `${quotaPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Mini Stats */}
        <div className="mt-6 grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">
            <Briefcase size={18} className="text-[#4F46E5]" />
            <div>
              <p className="text-xs text-slate-500">Deals Closed</p>
              <p className="text-base font-bold text-[#111827]">{profile.dealsClosed}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">
            <User size={18} className="text-[#06B6D4]" />
            <div>
              <p className="text-xs text-slate-500">Leads Assigned</p>
              <p className="text-base font-bold text-[#111827]">{profile.leadsAssigned}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-[#F8FAFC] p-3">
            <KeyRound size={18} className="text-[#10B981]" />
            <div>
              <p className="text-xs text-slate-500">2FA Status</p>
              <p className="text-base font-bold text-[#10B981]">
                {profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs + Content */}
      <div className="grid gap-6 lg:grid-cols-12">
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

        <div className="lg:col-span-9">
          {/* Tab 1: Personal Info */}
          {tab === 'overview' && (
            <form
              id="mycrm-profile-form"
              onSubmit={handleSaveProfile}
              className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Personal &amp; Work Information
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Full Name</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Job Title</label>
                  <input
                    type="text"
                    value={profile.jobTitle}
                    onChange={(e) => updateField('jobTitle', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Email</label>
                  <div className="relative">
                    <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Phone</label>
                  <div className="relative">
                    <Phone size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profile.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Department</label>
                  <div className="relative">
                    <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profile.department}
                      onChange={(e) => updateField('department', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Location</label>
                  <div className="relative">
                    <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={profile.location}
                      onChange={(e) => updateField('location', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Timezone</label>
                  <select
                    value={profile.timezone}
                    onChange={(e) => updateField('timezone', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                  >
                    <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
                    <option value="UTC">UTC</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    <option value="Europe/London">Europe/London (GMT)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">Website</label>
                  <div className="relative">
                    <Globe size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="url"
                      value={profile.website}
                      onChange={(e) => updateField('website', e.target.value)}
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Bio</label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => updateField('bio', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
            </form>
          )}

          {/* Tab 2: Security */}
          {tab === 'security' && (
            <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Password &amp; Account Security
              </h3>

              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                    />
                  </div>
                </div>

                {passwordMsg.text && (
                  <p
                    className={`text-xs font-medium ${
                      passwordMsg.type === 'success' ? 'text-[#10B981]' : 'text-[#EF4444]'
                    }`}
                  >
                    {passwordMsg.text}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#111827] px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
                >
                  <Lock size={14} /> Update Password
                </button>
              </form>

              <div className="space-y-3 border-t border-slate-100 pt-5">
                {[
                  [
                    'twoFactorEnabled',
                    'Two-Factor Authentication (2FA)',
                    'Authenticator app ya SMS OTP se login verify karein.',
                  ],
                  [
                    'loginAlerts',
                    'New Device Login Alerts',
                    'Naye browser ya IP se login honay par email alert bhejein.',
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
                      checked={!!profile[key]}
                      onChange={(e) => updateField(key, e.target.checked)}
                      className="h-4 w-4 accent-[#4F46E5]"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Tab 3: Preferences & Signature */}
          {tab === 'preferences' && (
            <form
              id="mycrm-profile-form"
              onSubmit={handleSaveProfile}
              className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                Notifications &amp; Email Signature
              </h3>

              <div className="space-y-3">
                {[
                  ['emailNotifications', 'Email Notifications', 'Important CRM updates email par receive karein.'],
                  ['taskReminders', 'Task & Follow-up Reminders', 'Due tasks aur overdue alerts ka reminder.'],
                  ['dealUpdates', 'Deal Stage Alerts', 'Won, lost ya high-value deal updates.'],
                  ['weeklyDigest', 'Weekly Performance Digest', 'Har Monday summary report.'],
                ].map(([key, title, desc]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#111827]">{title}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!profile[key]}
                      onChange={(e) => updateField(key, e.target.checked)}
                      className="h-4 w-4 accent-[#4F46E5]"
                    />
                  </label>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">
                  Email Signature
                </label>
                <textarea
                  rows={4}
                  value={profile.signature}
                  onChange={(e) => updateField('signature', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#4F46E5]"
                />
              </div>
            </form>
          )}

          {/* Tab 4: Sessions & Activity */}
          {tab === 'sessions' && (
            <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
              <div>
                <h3 className="border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                  Active Sessions
                </h3>
                <div className="mt-4 space-y-3">
                  {sessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-[#F8FAFC] p-4 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-[#111827]">
                          {s.device}{' '}
                          {s.current && (
                            <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-[#10B981]">
                              Current
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {s.location} · IP {s.ip} · {s.lastActive}
                        </p>
                      </div>
                      {!s.current && (
                        <button
                          type="button"
                          onClick={() => revokeSession(s.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-[#EF4444] hover:bg-rose-50"
                        >
                          <Trash2 size={13} /> Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-semibold text-[#111827]">
                  <Activity size={17} className="text-[#4F46E5]" /> Recent Account Activity
                </h3>
                <div className="mt-4 space-y-3">
                  {ACTIVITY_LOG.map((a) => (
                    <div key={a.id} className="border-l-2 border-[#4F46E5] pl-3 text-sm">
                      <p className="text-[#111827]">{a.text}</p>
                      <p className="text-xs text-slate-400">{a.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile