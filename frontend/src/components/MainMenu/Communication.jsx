import React, { useEffect, useState } from 'react'
import { Send, Mail, MessageCircle, Smartphone, Trash2 } from 'lucide-react'
import { crmRequest } from '../../api/crm'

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

const intl = (phone) => phone.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '92')
const toItem = (message) => ({
  ...message,
  id: message.id ?? message._id,
  time: message.createdAt ? new Date(message.createdAt).toLocaleString() : message.time,
})

function Communication() {
  const [contacts] = useState(() => read('crm.contacts'))
  const [contactId, setContactId] = useState('')
  const [channel, setChannel] = useState('Email')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [messages, setMessages] = useState([])

  useEffect(() => {
    const controller = new AbortController()
    crmRequest('/api/messages', { signal: controller.signal })
      .then((data) => setMessages(data.map(toItem)))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
    return () => controller.abort()
  }, [])

  const remove = async (id) => {
    setError('')
    try {
      await crmRequest(`/api/messages/${encodeURIComponent(id)}`, { method: 'DELETE' })
      setMessages((current) => current.filter((message) => message.id !== id))
    } catch (err) {
      setError(err.message || 'Delete nahi ho saka')
    }
  }

  const contact = contacts.find((item) => String(item.id) === contactId)
  const history = messages.filter((message) => !contactId || String(message.contactId) === contactId)

  const send = async (e) => {
    e.preventDefault()
    if (!contact || !body.trim()) return
    const to = channel === 'Email' ? contact.email : contact.phone
    if (!to) {
      setError(`${contact.name} ka ${channel === 'Email' ? 'email' : 'phone number'} Contacts mein add karein.`)
      return
    }

    const text = encodeURIComponent(body)
    if (channel === 'WhatsApp') window.open(`https://wa.me/${intl(to)}?text=${text}`, '_blank', 'noopener,noreferrer')

    setError('')
    try {
      const saved = await crmRequest('/api/messages', {
        method: 'POST',
        body: JSON.stringify({
          contactId: String(contact.id),
          name: contact.name,
          channel,
          subject: channel === 'Email' ? subject : '',
          body,
        }),
      })
      setMessages((current) => [toItem(saved), ...current])
      setSubject('')
      setBody('')

      if (channel === 'Email') {
        window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${text}`
      } else if (channel === 'SMS') {
        window.location.href = `sms:${to}?body=${text}`
      }
    } catch (err) {
      setError(err.message || 'History save nahi ho saki')
    }
  }

  return (
    <div className="grid items-start gap-4 xl:grid-cols-3">
      <form onSubmit={send} className={`${panel} space-y-3`}>
        <h3 className="font-semibold">New message</h3>
        <select required value={contactId} onChange={(e) => { setContactId(e.target.value); setError('') }} aria-label="Contact" className={field}>
          <option value="">Contact chunein</option>
          {contacts.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {!contacts.length && <p className="text-sm text-slate-500">Pehle Contacts page par contact add karein.</p>}
        <select value={channel} onChange={(e) => { setChannel(e.target.value); setError('') }} aria-label="Channel" className={field}>
          {Object.keys(channels).map((item) => <option key={item}>{item}</option>)}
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
        {history.map((message) => {
          const Icon = channels[message.channel] ?? Mail
          return (
            <div key={message.id} className="flex items-start gap-3 border-t border-slate-100 py-3 text-sm">
              <span className="rounded-full bg-indigo-100 p-2 text-indigo-700"><Icon size={16} /></span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{message.name} {message.subject && <span className="font-normal">({message.subject})</span>}</p>
                <p className="whitespace-pre-wrap break-words text-slate-600">{message.body}</p>
                <p className="text-xs text-slate-400">{message.channel}, {message.time}</p>
              </div>
              <button onClick={() => remove(message.id)} aria-label="Delete message" className="p-2 text-slate-400 hover:text-rose-600"><Trash2 size={16} /></button>
            </div>
          )
        })}
        {!history.length && <p className="text-sm text-slate-500">Abhi koi message nahi.</p>}
      </div>
    </div>
  )
}

export default Communication
