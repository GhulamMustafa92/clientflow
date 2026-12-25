import React, { useState } from 'react'
import { User, Building2, Bell, Save, CheckCircle2 } from 'lucide-react'
import { loadSettings, SETTINGS_KEY } from './settingsData'
const field = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500'

const sections = [
  { title: 'Profile', icon: User, fields: [['name', 'Full name', 'text'], ['email', 'Email', 'email'], ['phone', 'Phone', 'tel']] },
  { title: 'Company', icon: Building2, fields: [['company', 'Company name', 'text'], ['website', 'Website', 'url'], ['target', 'Monthly sales target ($)', 'number']] },
]
const toggles = [['emailAlerts', 'Email alerts'], ['taskReminders', 'Task reminders'], ['dealUpdates', 'Deal updates']]

function Setting({ onSave }) {
  const [form, setForm] = useState(loadSettings)
  const [message, setMessage] = useState('')

  const update = (key, value) => {
    setForm({ ...form, [key]: value })
    setMessage('')
  }

  const save = (e) => {
    e.preventDefault()
    const clean = { ...form, target: Number(form.target) }
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(clean))
      setMessage('Settings saved')
      onSave?.(clean)
    } catch {
      setMessage('Could not save settings')
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-2">
        {sections.map(({ title, icon: Icon, fields }) => (
          <section key={title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="mb-4 flex items-center gap-3 font-semibold">
              <span className="rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 p-2 text-white"><Icon size={18} /></span>
              {title}
            </h3>
            <div className="space-y-3">
              {fields.map(([key, label, type]) => (
                <label key={key} className="block text-sm text-slate-600">
                  {label}
                  <input type={type} min={type === 'number' ? 0 : undefined} value={form[key]} onChange={(e) => update(key, e.target.value)} className={`${field} mt-1`} />
                </label>
              ))}
            </div>
          </section>
        ))}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-3 flex items-center gap-3 font-semibold">
            <span className="rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 p-2 text-white"><Bell size={18} /></span>
            Notifications
          </h3>
          {toggles.map(([key, label]) => (
            <label key={key} className="flex cursor-pointer items-center justify-between border-t border-slate-100 py-3 text-sm">
              {label}
              <input type="checkbox" checked={form[key]} onChange={(e) => update(key, e.target.checked)} className="h-5 w-5 accent-indigo-600" />
            </label>
          ))}
        </section>
      </div>

      <div className="flex items-center justify-end gap-3">
        {message && <span role="status" className="flex items-center gap-1 text-sm text-slate-600"><CheckCircle2 size={16} /> {message}</span>}
        <button className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-5 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110">
          <Save size={16} /> Save changes
        </button>
      </div>
    </form>
  )
}

export default Setting