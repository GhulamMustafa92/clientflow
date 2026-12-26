import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, X } from 'lucide-react'
const HEAD = 120
const REST_SCALE = 0.8 // corner mein bot ka size
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function AiChat({ onClose, slotRef, data }) {
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    { from: 'ai', text: 'Hello! How can I help you today?' },
  ])
  const [text, setText] = useState('')
  const endRef = useRef(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [messages, loading])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const send = async (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || loading) return

    const next = [...messages, { from: 'user', text: value }]
    setMessages(next)
    setText('')
    setLoading(true)

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.filter((m) => !m.error).slice(-6), crm: data }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      setMessages((prev) => [...prev, { from: 'ai', text: result.reply }])
      if (result.page) {
        navigate(result.page)
        if (window.innerWidth < 640) onClose() // show the page on small screens
      }
    } catch (err) {
      const message = err instanceof TypeError ? 'Cannot reach the server.' : err.message
      setMessages((prev) => [...prev, { from: 'ai', text: message || 'Something went wrong.', error: true }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-label="AI Assistant"
      className="fixed bottom-6 right-6 z-40 flex h-[480px] max-h-[calc(100vh-3rem)] w-[360px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      style={{ animation: 'ai-chat-in .35s ease-out' }}
    >
      <div className="flex items-center gap-3 bg-[#111827] px-4 py-3 text-white">
        {/* The floating bot moves into this space */}
        <span ref={slotRef} className="h-12 w-12 shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-semibold">AI Assistant</p>
          <p className="flex items-center gap-1.5 text-xs text-slate-300">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" /> Online
          </p>
        </div>
        <button onClick={onClose} aria-label="Close chat" className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white">
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <p
              className={`max-w-[80%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm ${
                m.from === 'user'
                  ? 'rounded-br-md bg-[#4F46E5] text-white'
                  : 'rounded-bl-md border border-slate-200 bg-white text-[#111827]'
              }`}
            >
              {m.text}
            </p>
          </div>
        ))}
        {loading && <p className="animate-pulse text-sm text-slate-500">Typing...</p>}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="flex items-center gap-2 border-t border-slate-200 p-3">
        <input
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-sm text-[#111827] outline-none focus:border-[#4F46E5] focus:bg-white"
        />
        <button type="submit" disabled={loading} aria-label="Send message" className="disabled:opacity-50 flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5] text-white hover:bg-indigo-700">
          <Send size={16} />
        </button>
      </form>
    </div>
  )
}

export default function AiBot({ data }) {
  const boxRef = useRef(null)
  const headRef = useRef(null)
  const pupilsRef = useRef([])
  const [open, setOpen] = useState(false)
  const moverRef = useRef(null)
  const slotRef = useRef(null)

  // Move the bot between its corner and the chat header
  useLayoutEffect(() => {
    const place = () => {
      const mover = moverRef.current
      if (!open || !slotRef.current) {
        const rest = window.innerWidth < 640 ? 0.55 : REST_SCALE
        mover.style.transform = `translate(0px, 0px) scale(${rest})`
        return
      }
      const slot = slotRef.current.getBoundingClientRect()
      // offsetLeft/Top ignore transforms, so this is always the corner position
      const x = slot.left + slot.width / 2 - (mover.offsetLeft + HEAD / 2)
      const y = slot.top + slot.height / 2 - (mover.offsetTop + HEAD / 2)
      mover.style.transform = `translate(${x}px, ${y}px) scale(0.44)`
    }

    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [open])

  useEffect(() => {
    let frame = 0

    const look = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!boxRef.current || !headRef.current) return
        const r = boxRef.current.getBoundingClientRect()
        // -1 to 1, relative to the bot's center
        const clamp = (n) => Math.max(-1, Math.min(1, n))
        const x = clamp((e.clientX - (r.left + r.width / 2)) / 300)
        const y = clamp((e.clientY - (r.top + r.height / 2)) / 400)

        headRef.current.style.transform = `rotateY(${x * 25}deg) rotateX(${-y * 20}deg)`
        pupilsRef.current.forEach((p) => {
          if (p) p.style.transform = `translate(${x * 5}px, ${y * 5}px)`
        })
      })
    }

    window.addEventListener('pointermove', look)
    return () => {
      window.removeEventListener('pointermove', look)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
    {open && <AiChat data={data} slotRef={slotRef} onClose={() => setOpen(false)} />}
    <div
      ref={moverRef}
      className={`fixed bottom-1 right-0 sm:bottom-9 sm:right-17 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        open ? 'pointer-events-none z-50' : 'z-30'
      }`}
      style={{ width: HEAD, height: HEAD }}
    >
    <div
      ref={boxRef}
      role="button"
      tabIndex={open ? -1 : 0}
      aria-label="Open AI chat"
      onClick={() => setOpen(true)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          setOpen(true)
        }
      }}
      className="cursor-pointer rounded-full motion-reduce:!animate-none"
      style={{ width: HEAD, height: HEAD, perspective: 700, animation: open ? 'none' : 'ai-float 5s ease-in-out infinite' }}
    >
      <style>{`
        @keyframes ai-blink {
          0%, 45%, 48%, 100% { transform: scaleY(1); }
          46%, 47% { transform: scaleY(0.08); }
        }

        @keyframes ai-chat-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes ai-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
      `}</style>

      <div
        ref={headRef}
        className="relative h-full w-full transition-transform duration-150 ease-out"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Depth */}
        {[10, 8, 6, 4, 2].map((z) => (
          <div
            key={z}
            className="absolute inset-2 rounded-[38%] bg-[#4F46E5]"
            style={{ transform: `translateZ(-${z}px)` }}
          />
        ))}

        {/* Head */}
        <div className="absolute inset-2 rounded-[38%] border border-slate-200 bg-gradient-to-br from-white to-[#EEF2FF] shadow-[0_12px_28px_rgba(79,70,229,0.25)]" />

        {/* Side panels */}
        <span className="absolute left-0 top-12 h-7 w-2 rounded-l-full bg-[#4F46E5]" />
        <span className="absolute right-0 top-12 h-7 w-2 rounded-r-full bg-[#4F46E5]" />

        {/* Face details */}
        <div className="absolute inset-0" style={{ transform: 'translateZ(12px)' }}>
          {/* Visor */}
          <div className="absolute inset-x-5 top-8 flex h-11 items-center justify-center gap-4 rounded-2xl bg-[#111827]">
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex h-6 w-6 items-center justify-center"
                style={{ animation: 'ai-blink 5s infinite' }}
              >
                <span
                  ref={(el) => (pupilsRef.current[i] = el)}
                  className="relative h-3.5 w-3.5 rounded-full bg-[#06B6D4] shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                >
                  <span className="absolute right-0.5 top-0.5 h-1 w-1 rounded-full bg-white" />
                </span>
              </div>
            ))}
          </div>

          {/* Mouth */}
          <span className="absolute bottom-8 left-1/2 h-1 w-6 -translate-x-1/2 rounded-full bg-[#4F46E5]" />

          {/* AI label */}
          <span className="absolute inset-x-0 bottom-3.5 text-center text-[10px] font-bold tracking-[3px] text-[#111827]">
            AI
          </span>

          {/* Online status */}
          <span className="absolute right-4 top-4 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#10B981]" />
        </div>
      </div>
    </div>
    </div>
    </>
  )
}