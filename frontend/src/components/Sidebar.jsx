import React, { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu, X, Zap, Search, ChevronDown, PanelLeftClose, PanelLeftOpen,
  LayoutDashboard, UserPlus, Users, Contact, Handshake, GitBranch, CheckSquare, Calendar, Activity, MessageSquare,
  FileText, Receipt, CreditCard, Package, Megaphone, Mail, PieChart, UsersRound, ShieldCheck, BarChart3,
  Bell, Settings, LifeBuoy, CircleUser,
  LayoutGrid, BadgeDollarSign, Sparkles, Shield, SlidersHorizontal,
} from 'lucide-react'

const page = (label, icon, path, key = label) => ({ label, icon, path, key })

const groups = [
  {
    title: 'Main Menu',
    icon: LayoutGrid,
    items: [
      page('Dashboard', LayoutDashboard, '/'),
      page('Leads', UserPlus, '/leads'),
      page('Customers', Users, '/customers'),
      page('Contacts', Contact, '/contacts'),
      page('Deals', Handshake, '/deals'),
      page('Sales Pipeline', GitBranch, '/pipeline'),
      page('Tasks', CheckSquare, '/tasks'),
      page('Calendar & Meetings', Calendar, '/calendar'),
      page('Activities', Activity, '/activities'),
      page('Communications', MessageSquare, '/communications'),
    ],
  },
  {
    title: 'Sales & Finance',
    icon: BadgeDollarSign,
    items: [
      page('Quotations', FileText, '/quotations'),
      page('Invoices', Receipt, '/invoices'),
      page('Payments', CreditCard, '/payments'),
      page('Products & Services', Package, '/products'),
    ],
  },
  {
    title: 'Marketing',
    icon: Sparkles,
    items: [
      page('Campaigns', Megaphone, '/campaigns'),
      page('Email Marketing', Mail, '/email-marketing'),
      page('Customer Segments', PieChart, '/customer-segmentation'),
    ],
  },
  {
    title: 'Management',
    icon: Shield,
    items: [
      page('Team Members', UsersRound, '/team'),
      page('Roles & Permissions', ShieldCheck, '/roles'),
      page('Reports & Analytics', BarChart3, '/reports', 'Reports'),
    ],
  },
  {
    title: 'System',
    icon: SlidersHorizontal,
    items: [
      page('Notifications', Bell, '/notifications'),
      page('Settings', Settings, '/settings'),
      page('Help & Support', LifeBuoy, '/help'),
      page('Profile & Account', CircleUser, '/profile'),
    ],
  },
]

const pages = groups.flatMap((g) => g.items)

function Sidebar({ active, setActive }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [mini, setMini] = useState(false)
  const [closed, setClosed] = useState([])
  const searchRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const previous = useRef({ pathname: null, active })

  // URL aur Dashboard ke active page ko ek jaisa rakhta hai
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/'
    if (previous.current.pathname !== pathname) {
      setActive(pages.find((p) => p.path === path)?.key ?? 'Page not found')
    } else if (previous.current.active !== active) {
      const target = pages.find((p) => p.key === active)
      if (target && target.path !== path) navigate(target.path)
    }
    previous.current = { pathname, active }
  }, [pathname, active, setActive, navigate])

  // Ctrl+K ya Cmd+K se search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setMini(false)
        setOpen(true)
        setTimeout(() => searchRef.current?.focus(), 0)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const q = query.trim().toLowerCase()
  const shown = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((p) => p.label.toLowerCase().includes(q)),
    }))
    .filter((group) => group.items.length)

  const close = () => {
    setOpen(false)
    setQuery('')
  }

  const onSearchKey = (e) => {
    if (e.key === 'Enter' && q && shown.length) {
      navigate(shown[0].items[0].path)
      close()
    }
    if (e.key === 'Escape') setQuery('')
  }

  const hideMini = mini ? 'md:hidden' : ''

  return (
    <aside
      className={`flex shrink-0 flex-col bg-gradient-to-b from-[#0f172a] via-[#1e1b4b] to-[#312e81] p-4 transition-[width] md:sticky md:top-0 md:h-screen print:hidden ${
        mini ? 'md:w-20' : 'md:w-72'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className={`flex items-center gap-2.5 text-xl font-bold text-white ${hideMini}`}>
          <span className="rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 p-2 shadow-md shadow-indigo-950/40">
            <Zap size={18} />
          </span>
          ClientFlow
        </h2>
        <button
          className="hidden origin-center rounded-lg p-2 text-slate-300 transition duration-150 hover:bg-white/10 hover:text-white active:scale-105 md:block"
          aria-label={mini ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setMini(!mini)}
        >
          {mini ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
        <button
          className="origin-center text-white transition duration-150 active:scale-105 md:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      <div className={`${open ? 'flex' : 'hidden'} min-h-0 flex-1 flex-col md:flex`}>
        <label
          className={`mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-slate-300 focus-within:border-cyan-400/60 ${hideMini}`}
        >
          <Search size={16} />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onSearchKey}
            placeholder="Search (Ctrl+K)"
            className="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-slate-400"
          />
        </label>

        <nav className="mt-4 max-h-[65vh] min-h-0 flex-1 space-y-3 overflow-y-auto px-1 pr-1.5 [scrollbar-width:none] md:max-h-none">
          {shown.map(({ title, icon: GroupIcon, items }) => {
            const folded = !q && closed.includes(title)
            return (
              <div
                key={title}
                className="rounded-2xl border border-white/10 bg-white/[0.04] p-2"
              >
                <button
                  onClick={() =>
                    setClosed(folded ? closed.filter((t) => t !== title) : [...closed, title])
                  }
                  aria-expanded={!folded}
                  title={title}
                  className={`flex w-full origin-left items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-bold uppercase tracking-wider text-indigo-200 transition duration-150 hover:bg-white/10 active:scale-105 ${
                    mini ? 'md:justify-center' : 'justify-between'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-cyan-300">
                      <GroupIcon size={14} />
                    </span>
                    <span className={hideMini}>{title}</span>
                  </span>
                  <span className={`flex items-center gap-1.5 ${hideMini}`}>
                    <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-200">
                      {items.length}
                    </span>
                    <ChevronDown
                      size={14}
                      className={`transition ${folded ? '-rotate-90' : ''}`}
                    />
                  </span>
                </button>

                <div className={`mt-1 ${folded ? (mini ? 'hidden md:block' : 'hidden') : ''}`}>
                  {items.map(({ label, icon: Icon, path }) => (
                    <NavLink
                      key={path}
                      to={path}
                      end={path === '/'}
                      onClick={close}
                      title={label}
                      className={({ isActive }) =>
                        `mb-0.5 flex origin-left items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition duration-150 active:scale-105 ${
                          mini ? 'md:justify-center' : ''
                        } ${
                          isActive
                            ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-950/50'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon size={17} className="shrink-0" />
                      <span className={`flex-1 truncate ${hideMini}`}>{label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            )
          })}
          {!shown.length && <p className="px-3 text-sm text-slate-400">Koi page nahi mila.</p>}
        </nav>
      </div>
    </aside>
  )
}

export default Sidebar