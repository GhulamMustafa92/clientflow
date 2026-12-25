export const SETTINGS_KEY = 'crm-settings'
const defaults = {
  name: '', email: '', phone: '', company: '', website: '', target: 200000,
  emailAlerts: true, taskReminders: true, dealUpdates: false,
}

export function loadSettings() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(SETTINGS_KEY)) }
  } catch {
    return defaults
  }
}
