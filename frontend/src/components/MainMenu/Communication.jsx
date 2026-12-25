import React, { useEffect, useState } from 'react'
import { Send, Mail, MessageCircle, Smartphone, Trash2 } from 'lucide-react'

const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const field = 'w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500'
const channels = { Email: Mail, WhatsApp: MessageCircle, SMS: Smartphone }

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

// 0300... ko WhatsApp ke liye 92300... banata hai
const intl = (phone) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '92')

function Communication() {
  const [contacts] = useState(() => read('crm.contacts'))
  const [messages, setMessages] = useState(() => read('crm.messages'))
  const [contactId, setContactId] = useState('')
  const [channel, setChannel] = useState('Email')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem('crm.messages', JSON.stringify(messages))
  }, [messages])

  const contact = contacts.find((c) => String(c.id) === contactId)
  const history = messages.filter((x) => !contactId || String(x.contactId) === contactId)

  const send = (e) => {
    e.preventDefault()
    if (!contact || !body.trim()) return
    const to = channel === 'Email' ? contact.email : contact.phone
    if (!to) return setError(`${contact.name} ka ${channel === 'Email' ? 'email' : 'phone number'} Contacts mein add karein.`)

    const text = encodeURIComponent(body)
    if (channel === 'WhatsApp') window.open(`https://wa.me/${intl(to)}?text=${text}`, '_blank', 'noopener')
    else if (channel === 'Email') window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${text}`
    else window.location.href = `sms:${to}?body=${text}`

    setMessages([{ id: Date.now(), contactId: contact.id, name: contact.name, channel, subject: channel === 'Email' ? subject : '', body, time: new Date().toLocaleString() }, ...messages])
    setSubject('')
    setBody('')
    setError('')
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <form onSubmit={send} className={`${panel} space-y-3`}>
        <h3 className="font-semibold">New message</h3>
        <select required value={contactId} onChange={(e) => { setContactId(e.target.value); setError('') }} aria-label="Contact" className={field}>
          <option value="">Contact chunein</option>
          {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {!contacts.length && <p className="text-sm text-slate-500">Pehle Contacts page par contact add karein.</p>}
        <select value={channel} onChange={(e) => { setChannel(e.target.value); setError('') }} aria-label="Channel" className={field}>
          {Object.keys(channels).map((c) => <option key={c}>{c}</option>)}
        </select>
        {channel === 'Email' && <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" aria-label="Subject" className={field} />}
        <textarea required rows={5} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Message likhein" aria-label="Message" className={field} />
        {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
        <button className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2 text-sm font-medium text-white">
          <Send size={16} /> Open in {channel}
        </button>
      </form>

      <div className={`${panel} xl:col-span-2`}>
        <h3 className="mb-3 font-semibold">{contact ? `History: ${contact.name}` : 'All messages'}</h3>
        {history.map((x) => {
          const Icon = channels[x.channel]
          return (
            <div key={x.id} className="flex items-start gap-3 border-t border-slate-100 py-3 text-sm">
              <span className="rounded-full bg-indigo-100 p-2 text-indigo-700"><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{x.name} {x.subject && <span className="font-normal">({x.subject})</span>}</p>
                <p className="whitespace-pre-wrap break-words text-slate-600">{x.body}</p>
                <p className="text-xs text-slate-400">{x.channel}, {x.time}</p>
              </div>
              <button onClick={() => setMessages(messages.filter((v) => v.id !== x.id))} aria-label="Delete message" className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button>
            </div>
          )
        })}
        {!history.length && <p className="text-sm text-slate-500">Abhi koi message nahi.</p>}
      </div>
    </div>
  )
}

export default Communication