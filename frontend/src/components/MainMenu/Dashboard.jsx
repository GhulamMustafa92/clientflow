import React, { useEffect, useMemo, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  DollarSign,
  Users,
  UserPlus,
  Briefcase,
  Receipt,
  CheckSquare,
  TrendingUp,
  BarChart3,
  Filter,
  PieChart as PieChartIcon,
  Trophy,
  Download,
  Plus,
  Flame,
  Calendar,
  Activity,
  Search,
  Bell,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  AlertCircle,
  AlertTriangle,
  PhoneCall,
  Package,
  Building2,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  X,
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar as RechartsBar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { loadSettings } from '../settingsData'
import { API_URL } from '../../api/crm'
import Sidebar from '../Sidebar'
import AiBot from '../AiBot'
import ProfitFlow from '../ProfitFlow'
const EMPTY_DASHBOARD = {
  leads: [],
  customers: [],
  deals: [],
  tasks: [],
  followUps: [],
  invoices: [],
  activities: [],
  revenue: [],
  products: [],
  meetings: [],
}

const COLORS = {
  navy: '#111827',
  indigo: '#4F46E5',
  lightIndigo: '#EEF2FF',
  bg: '#F8FAFC',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  cyan: '#06B6D4',
}

const SOURCE_PALETTE = [
  '#4F46E5',
  '#06B6D4',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#64748B',
]

const LEAD_SOURCES = [
  'Website',
  'Facebook',
  'Instagram',
  'LinkedIn',
  'Referral',
  'WhatsApp',
  'Other Sources',
]

const PIPELINE_STAGES = [
  'New Lead',
  'Contacted',
  'Qualified',
  'Proposal',
  'Negotiation',
  'Won',
  'Lost',
]

const FUNNEL_STAGES = [
  { key: 'New', color: '#4F46E5' },
  { key: 'Contacted', color: '#06B6D4' },
  { key: 'Qualified', color: '#6366F1' },
  { key: 'Proposal', color: '#F59E0B' },
  { key: 'Negotiation', color: '#8B5CF6' },
  { key: 'Won', color: '#10B981' },
]

const money = (n) => '$' + Math.round(Number(n) || 0).toLocaleString()
const sum = (list, get) => list.reduce((t, x) => t + (Number(get(x)) || 0), 0)
const panelClass =
  'rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md'

const getGreeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

const normalizeSource = (src) => {
  if (!src) return 'Other Sources'
  const match = LEAD_SOURCES.find((s) => s.toLowerCase() === String(src).trim().toLowerCase())
  return match || 'Other Sources'
}

const daysOverdue = (dueDate) => {
  if (!dueDate) return 0
  const diff = Date.now() - new Date(dueDate).getTime()
  return diff > 0 ? Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24))) : 0
}

function Panel({ title, subtitle, icon: Icon, action, className = '', children }) {
  return (
    <section className={`${panelClass} ${className}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {Icon && (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
              <Icon size={17} />
            </span>
          )}
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

function ProgressBar({ label, value, total, text, color = COLORS.indigo }) {
  const width = total ? Math.min(100, Math.round((value / total) * 100)) : 0
  return (
    <div className="mb-3 text-sm last:mb-0">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="truncate text-slate-600">{label}</span>
        {text !== '' && (
          <span className="shrink-0 font-semibold text-[#111827]">{text ?? value}</span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  )
}

function EmptyState({ text }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-[#F8FAFC]/60 py-8 text-center text-sm text-slate-400">
      <AlertCircle size={20} className="mb-1.5 opacity-70" />
      <p>{text}</p>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const isDashboard = location.pathname === '/'

  const [data, setData] = useState(EMPTY_DASHBOARD)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [reload, setReload] = useState(0)
  const [active, setActive] = useState('Dashboard')
  const [leads, setLeads] = useState([])
  const [customers, setCustomers] = useState([])
  const [deals, setDeals] = useState([])
  const [tasks, setTasks] = useState([])
  const [followUps, setFollowUps] = useState([])
  const [dashboardDate] = useState(() => new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }))

  const { invoices = [], activities = [], revenue = [], products = [], meetings = [] } = data
  const [target, setTarget] = useState(() => loadSettings()?.target || 0)

  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('Monthly')
  const [customRange, setCustomRange] = useState({ start: '', end: '' })
  const [salesMetric, setSalesMetric] = useState('revenue') // revenue | sales | won | lost
  const [hiddenSeries, setHiddenSeries] = useState({})
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const loadDashboard = async () => {
      try {
        const response = await fetch(`${API_URL}/api/dashboard`, { signal: controller.signal })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not load dashboard')

        const dashboard = { ...EMPTY_DASHBOARD, ...result }
        setData(dashboard)
        setLeads(dashboard.leads)
        setCustomers(dashboard.customers)
        setDeals(dashboard.deals)
        setTasks(dashboard.tasks)
        setFollowUps(dashboard.followUps)
        setError(null)
      } catch (err) {
        if (err.name === 'AbortError') return
        setError(
          err instanceof TypeError
            ? 'Could not reach the API. Check the production API URL and backend CORS settings.'
            : err.message || 'Could not load dashboard'
        )
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    loadDashboard()
    return () => controller.abort()
  }, [reload])

  const retryDashboard = () => {
    setError(null)
    setIsLoading(true)
    setReload((value) => value + 1)
  }

  const outletContext = {
    leads,
    setLeads,
    customers,
    setCustomers,
    deals,
    setDeals,
    tasks,
    setTasks,
    followUps,
    setFollowUps,
    activities,
    revenue,
    target,
    setTarget,
  }

  // ---- Deduplicated & Safe Records ----
  const uniqueActivities = useMemo(() => {
    const seen = new Set()
    return activities.filter((a) => {
      const key = a.id ?? `${a.text}-${a.time}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [activities])

  const wonDeals = useMemo(() => deals.filter((d) => d.stage === 'Won'), [deals])
  const openDeals = useMemo(
    () => deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost'),
    [deals]
  )
  const wonTotal = useMemo(() => sum(wonDeals, (d) => d.value), [wonDeals])

  // Invoice & Payment aggregations (actual records)
  const paidInvoices = useMemo(() => invoices.filter((i) => i.status === 'Paid'), [invoices])
  const unpaidInvoices = useMemo(() => invoices.filter((i) => i.status === 'Unpaid'), [invoices])
  const partialInvoices = useMemo(() => invoices.filter((i) => i.status === 'Partial'), [invoices])
  const overdueInvoices = useMemo(() => invoices.filter((i) => i.status === 'Overdue'), [invoices])

  const collectedTotal = useMemo(
    () =>
      sum(paidInvoices, (i) => i.paidAmount ?? i.amount) +
      sum(partialInvoices, (i) => i.paidAmount ?? 0),
    [paidInvoices, partialInvoices]
  )

  const outstandingTotal = useMemo(
    () =>
      invoices
        .filter((i) => i.status !== 'Paid')
        .reduce((acc, i) => {
          const bal =
            i.balanceDue != null
              ? Number(i.balanceDue)
              : Math.max(0, Number(i.amount || 0) - Number(i.paidAmount || 0))
          return acc + bal
        }, 0),
    [invoices]
  )

  const pendingTasks = useMemo(() => tasks.filter((t) => !t.done && t.status !== 'Completed'), [tasks])
  const overdueTasks = useMemo(
    () =>
      pendingTasks
        .filter((t) => t.dueDate && new Date(t.dueDate) < new Date())
        .map((t) => ({ ...t, daysOverdue: daysOverdue(t.dueDate) }))
        .sort((a, b) => b.daysOverdue - a.daysOverdue),
    [pendingTasks]
  )

  // Search filter
  const q = searchQuery.trim().toLowerCase()
  const filteredLeads = useMemo(
    () =>
      !q
        ? leads
        : leads.filter(
            (l) =>
              l.name?.toLowerCase().includes(q) ||
              l.company?.toLowerCase().includes(q) ||
              l.email?.toLowerCase().includes(q) ||
              l.source?.toLowerCase().includes(q)
          ),
    [leads, q]
  )
  const filteredDeals = useMemo(
    () =>
      !q
        ? deals
        : deals.filter(
            (d) =>
              d.title?.toLowerCase().includes(q) ||
              d.company?.toLowerCase().includes(q) ||
              d.owner?.toLowerCase().includes(q)
          ),
    [deals, q]
  )

  // Filtered revenue series (respects period & custom range if dates exist on rows)
  const filteredRevenue = useMemo(() => {
    let rows = [...revenue]
    if (dateFilter === 'Custom Date Range' && (customRange.start || customRange.end)) {
      rows = rows.filter((r) => {
        if (!r.date) return true
        const d = new Date(r.date)
        if (customRange.start && d < new Date(customRange.start)) return false
        if (customRange.end && d > new Date(customRange.end)) return false
        return true
      })
    }
    if (dateFilter === 'Yearly') {
      const grouped = {}
      rows.forEach((r) => {
        const yr = r.year || (r.month ? String(r.month).slice(-4) : 'Current')
        if (!grouped[yr]) grouped[yr] = { month: yr, won: 0, collected: 0, sales: 0, wonDeals: 0, lostDeals: 0 }
        grouped[yr].won += Number(r.won || 0)
        grouped[yr].collected += Number(r.collected || 0)
        grouped[yr].sales += Number(r.sales ?? r.won ?? 0)
        grouped[yr].wonDeals += Number(r.wonDeals || 0)
        grouped[yr].lostDeals += Number(r.lostDeals || 0)
      })
      return Object.values(grouped)
    }
    return rows
  }, [revenue, dateFilter, customRange])

  // 2. Overview Statistics Cards (6 cards)
  const kpiCards = [
    {
      title: 'Revenue Won',
      value: money(wonTotal),
      change: `${wonDeals.length} won`,
      positive: true,
      note: 'Closed deal value',
      icon: DollarSign,
      iconBg: 'bg-[#EEF2FF] text-[#4F46E5]',
      route: '/deals',
    },
    {
      title: 'Total Customers',
      value: customers.length.toLocaleString(),
      change: 'Verified',
      positive: true,
      note: 'Active customer accounts',
      icon: Users,
      iconBg: 'bg-emerald-50 text-[#10B981]',
      route: '/customers',
    },
    {
      title: 'Total Leads',
      value: leads.length.toLocaleString(),
      change: `${leads.filter((l) => l.status === 'New').length} new`,
      positive: true,
      note: 'Tracked lead records',
      icon: UserPlus,
      iconBg: 'bg-cyan-50 text-[#06B6D4]',
      route: '/leads',
    },
    {
      title: 'Active Deals',
      value: openDeals.length.toLocaleString(),
      change: money(sum(openDeals, (d) => d.value)),
      positive: true,
      note: 'Open pipeline deals',
      icon: Briefcase,
      iconBg: 'bg-indigo-50 text-[#4F46E5]',
      route: '/pipeline',
    },
    {
      title: 'Outstanding Payments',
      value: money(outstandingTotal),
      change: `${overdueInvoices.length} overdue`,
      positive: overdueInvoices.length === 0,
      note: 'Unpaid & partial balance',
      icon: Receipt,
      iconBg: 'bg-rose-50 text-[#EF4444]',
      route: '/invoices',
    },
    {
      title: 'Pending Tasks',
      value: pendingTasks.length.toLocaleString(),
      change: `${overdueTasks.length} overdue`,
      positive: overdueTasks.length === 0,
      note: 'Open action items',
      icon: CheckSquare,
      iconBg: 'bg-amber-50 text-[#F59E0B]',
      route: '/tasks',
    },
  ]

  // 5. Sales Pipeline Overview
  const pipelineStats = useMemo(
    () =>
      PIPELINE_STAGES.map((stage) => {
        const items = deals.filter((d) => d.stage === stage)
        const totalVal = sum(items, (d) => d.value)
        const convPct = deals.length ? Math.round((items.length / deals.length) * 100) : 0
        return { stage, count: items.length, value: totalVal, convPct }
      }),
    [deals]
  )

  // 6. Lead Statistics & Conversion Funnel
  const funnelData = useMemo(() => {
    const total = leads.length
    return FUNNEL_STAGES.map((st, i) => {
      const count = leads.filter(
        (l) => l.status === st.key || (st.key === 'Won' && l.status === 'Converted')
      ).length
      const prevCount = i === 0 ? total : leads.filter((l) => l.status === FUNNEL_STAGES[i - 1].key).length
      const conversionRate = prevCount ? Math.round((count / prevCount) * 100) : 0
      const dropOffRate = prevCount ? Math.max(0, 100 - conversionRate) : 0
      return {
        stage: st.key,
        count,
        color: st.color,
        conversionRate,
        dropOffRate,
      }
    })
  }, [leads])

  // 7. Lead Sources Analytics
  const sourceStats = useMemo(() => {
    const total = leads.length
    return LEAD_SOURCES.map((source, idx) => {
      const count = leads.filter((l) => normalizeSource(l.source) === source).length
      const pct = total ? Math.round((count / total) * 100) : 0
      return { name: source, value: count, pct, color: SOURCE_PALETTE[idx % SOURCE_PALETTE.length] }
    })
  }, [leads])

  // 8. Team Performance
  const teamStats = useMemo(() => {
    const names = [...new Set([...deals.map((d) => d.owner), ...leads.map((l) => l.owner)].filter(Boolean))]
    return names
      .map((name) => {
        const ownerDeals = deals.filter((d) => d.owner === name)
        const ownerWon = ownerDeals.filter((d) => d.stage === 'Won')
        const rev = sum(ownerWon, (d) => d.value)
        const assignedLeads = leads.filter((l) => l.owner === name).length
        const memberTarget = target ? Math.round(target / Math.max(1, names.length)) : 0
        const pct = memberTarget ? Math.min(100, Math.round((rev / memberTarget) * 100)) : 0
        return {
          name,
          assignedLeads,
          dealsWon: ownerWon.length,
          revenue: rev,
          target: memberTarget,
          pct,
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
  }, [deals, leads, target])

  // 9. Hot Deals
  const hotDeals = useMemo(
    () =>
      [...filteredDeals]
        .filter((d) => d.stage !== 'Won' && d.stage !== 'Lost')
        .sort((a, b) => {
          const scoreA = (Number(a.value) || 0) * (Number(a.probability) || 0)
          const scoreB = (Number(b.value) || 0) * (Number(b.probability) || 0)
          return scoreB - scoreA
        })
        .slice(0, 5),
    [filteredDeals]
  )

  // 12. Upcoming Follow-ups actions
  const completeFollowUp = (id) =>
    setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, status: 'Completed' } : f)))

  const rescheduleFollowUp = (id) => {
    const nextDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
    setFollowUps((prev) =>
      prev.map((f) => (f.id === id ? { ...f, dateTime: nextDate, status: 'Rescheduled' } : f))
    )
  }

  // 15. Top Customers
  const topCustomers = useMemo(() => {
    return customers
      .map((c) => {
        const custDeals = deals.filter((d) => d.company === c.company || d.company === c.name)
        return {
          id: c.id,
          name: c.name || c.company,
          dealsCount: custDeals.length,
          revenue: sum(custDeals.filter((d) => d.stage === 'Won'), (d) => d.value),
          lastActivity: c.lastActivity || '—',
        }
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
  }, [customers, deals])

  // 16. Top Products & Services (only when actual sales data exists)
  const topProducts = useMemo(
    () =>
      (products || [])
        .filter((p) => Number(p.unitsSold ?? p.orders ?? 0) > 0 || Number(p.revenue ?? 0) > 0)
        .sort((a, b) => Number(b.revenue || 0) - Number(a.revenue || 0))
        .slice(0, 5),
    [products]
  )

  // Notifications
  const alerts = useMemo(() => {
    const list = []
    overdueInvoices.forEach((inv) =>
      list.push({ id: `inv-${inv.id}`, text: `Overdue invoice: ${inv.number || inv.id}`, route: '/invoices', tone: 'danger' })
    )
    overdueTasks.slice(0, 3).forEach((t) =>
      list.push({ id: `ot-${t.id}`, text: `Overdue task: ${t.title}`, route: '/tasks', tone: 'danger' })
    )
    followUps
      .filter((f) => f.status !== 'Completed')
      .slice(0, 2)
      .forEach((f) =>
        list.push({ id: `fu-${f.id}`, text: `Follow-up: ${f.customerName || f.company}`, route: '/customers', tone: 'warning' })
      )
    return list
  }, [overdueInvoices, overdueTasks, followUps])

  const toggleLegend = (entry) => {
    const key = entry?.dataKey
    if (!key) return
    setHiddenSeries((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const exportCsv = () => {
    const rows = [
      ['Title', 'Company', 'Value', 'Stage', 'Probability', 'Owner'],
      ...deals.map((d) => [d.title, d.company, d.value, d.stage, d.probability, d.owner]),
    ]
    const blob = new Blob(
      [rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')],
      { type: 'text/csv;charset=utf-8;' }
    )
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `ClientFlow-analytics-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const salesBarKey =
    salesMetric === 'sales'
      ? 'sales'
      : salesMetric === 'won'
      ? 'wonDeals'
      : salesMetric === 'lost'
      ? 'lostDeals'
      : 'won'

    return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] md:flex">
      <Sidebar active={active} setActive={setActive} />

      <main className="min-w-0 flex-1 space-y-4 p-3 pb-24 sm:p-4 md:space-y-6 md:p-6 lg:p-8">
        {/* 1. Welcome Header and Quick Actions */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#111827] md:text-2xl">
              {getGreeting()}, <span className="text-[#4F46E5]">ClientFlow</span>
            </h1>
            <p className="text-xs text-slate-500">{dashboardDate}</p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
            <div className="relative w-full sm:w-auto">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads, deals..."
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none transition focus:border-[#4F46E5] focus:bg-white sm:w-52 sm:focus:w-60"
              />
            </div>

            <div className="relative">
              <button
                onClick={() => setShowNotifications((s) => !s)}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-[#EEF2FF] hover:text-[#4F46E5]"
                aria-label="Notifications"
              >
                <Bell size={18} />
                {alerts.length > 0 && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#EF4444]" />
                )}
              </button>

              {showNotifications && (
                <div className="fixed inset-x-3 top-20 z-40 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                    <span className="text-sm font-semibold text-[#111827]">Alerts ({alerts.length})</span>
                    <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                      <X size={15} />
                    </button>
                  </div>
                  {alerts.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400">No active alerts</p>
                  ) : (
                    <div className="max-h-60 space-y-1.5 overflow-y-auto">
                      {alerts.map((al) => (
                        <button
                          key={al.id}
                          onClick={() => {
                            setShowNotifications(false)
                            navigate(al.route)
                          }}
                          className="flex w-full items-center gap-2 rounded-xl p-2 text-left text-xs hover:bg-slate-50"
                        >
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${
                              al.tone === 'danger' ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'
                            }`}
                          />
                          <span className="min-w-0 break-words text-slate-700">{al.text}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={exportCsv}
              className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:flex-none"
            >
              <Download size={15} /> Export
            </button>
            <button
              onClick={() => navigate('/leads')}
              className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#EEF2FF] px-3 py-2 text-sm font-medium text-[#4F46E5] hover:bg-indigo-100 sm:flex-none"
            >
              <Plus size={15} /> New Lead
            </button>
            <button
              onClick={() => navigate('/deals')}
              className="flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#4F46E5] px-3.5 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 sm:flex-none"
            >
              <Plus size={15} /> New Deal
            </button>
          </div>
        </header>

        {error && isDashboard ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} />
              <span>{error}</span>
            </div>
            <button
              onClick={retryDashboard}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-700"
            >
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : !isDashboard ? (
          <Outlet context={outletContext} />
        ) : isLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : (
          <>
            {/* 2. Overview Statistics Cards */}
            <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
              {kpiCards.map((c) => {
                const Icon = c.icon
                return (
                  <button
                    key={c.title}
                    onClick={() => navigate(c.route)}
                    className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#4F46E5]/40 sm:p-4"
                  >
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-1">
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${c.iconBg}`}>
                        <Icon size={18} />
                      </span>
                      <span
                        className={`inline-flex items-center gap-0.5 text-xs font-medium ${
                          c.positive ? 'text-[#10B981]' : 'text-[#EF4444]'
                        }`}
                      >
                        {c.positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                        {c.change}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-500">{c.title}</p>
                    <p className="mt-1 break-words text-lg font-bold text-[#111827] sm:text-xl">{c.value}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{c.note}</p>
                  </button>
                )
              })}
            </section>

            <section className="grid gap-4 md:gap-6 xl:grid-cols-3">
              <div className="min-w-0 xl:col-span-2 [&>section]:h-full">
                <ProfitFlow
                  deals={deals}
                  leads={leads}
                  customers={customers}
                  invoices={invoices}
                  products={products}
                />
              </div>

              <Panel title="Profit Summary" subtitle="Collection and targets" icon={DollarSign}>
                <div className="mb-4 rounded-xl bg-[#111827] p-4 text-white">
                  <p className="text-xs text-slate-300">Collected Amount</p>
                  <p className="mt-1 break-words text-2xl font-bold">{money(collectedTotal)}</p>
                  <p className="mt-1 text-xs text-[#06B6D4]">{money(outstandingTotal)} outstanding</p>
                </div>

                <ProgressBar
                  label="Sales target"
                  value={wonTotal}
                  total={target}
                  text={target ? `${Math.round((wonTotal / target) * 100)}%` : 'Not set'}
                />
                <ProgressBar
                  label="Payment collection"
                  value={collectedTotal}
                  total={collectedTotal + outstandingTotal}
                  text={`${Math.round((collectedTotal / (collectedTotal + outstandingTotal || 1)) * 100)}%`}
                  color={COLORS.success}
                />
                <ProgressBar
                  label="Win rate"
                  value={wonDeals.length}
                  total={deals.length - openDeals.length}
                  text={`${Math.round((wonDeals.length / (deals.length - openDeals.length || 1)) * 100)}%`}
                  color={COLORS.cyan}
                />

                <p className="mb-1 mt-5 text-xs font-semibold text-slate-500">Next likely revenue</p>
                <div className="divide-y divide-slate-100 text-sm">
                  {hotDeals.slice(0, 3).map((d) => (
                    <button
                      key={d.id}
                      onClick={() => navigate('/deals')}
                      className="flex w-full items-center justify-between gap-2 py-2 text-left hover:bg-slate-50"
                    >
                      <span className="truncate text-[#111827]">{d.title}</span>
                      <span className="shrink-0 font-semibold text-[#4F46E5]">{money(d.value)}</span>
                    </button>
                  ))}
                </div>
              </Panel>
            </section>

            {/* 3. Revenue Statistics Chart + Sales Performance Bar Chart */}
            <section className="grid gap-4 md:gap-6 xl:grid-cols-3">
              <Panel
                title="Revenue Statistics"
                subtitle="Revenue Won vs Collected Revenue"
                icon={TrendingUp}
                className="xl:col-span-2"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#4F46E5]"
                    >
                      <option>Daily</option>
                      <option>Weekly</option>
                      <option>Monthly</option>
                      <option>Yearly</option>
                      <option>Custom Date Range</option>
                    </select>
                    {dateFilter === 'Custom Date Range' && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <input
                          type="date"
                          value={customRange.start}
                          onChange={(e) => setCustomRange((r) => ({ ...r, start: e.target.value }))}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <input
                          type="date"
                          value={customRange.end}
                          onChange={(e) => setCustomRange((r) => ({ ...r, end: e.target.value }))}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                      </div>
                    )}
                  </div>
                }
              >
                {filteredRevenue.length === 0 ? (
                  <EmptyState text="No revenue records found for this filter." />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={filteredRevenue}>
                      <defs>
                        <linearGradient id="wonGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.indigo} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.indigo} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.success} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={12} stroke="#64748B" />
                      <YAxis
                        width={45}
                        fontSize={12}
                        stroke="#64748B"
                        tickFormatter={(v) => (v >= 1000 ? `$${Math.round(v / 1000)}K` : `$${v}`)}
                      />
                      <Tooltip formatter={(val) => money(val)} />
                      <Legend onClick={toggleLegend} />
                      <Area
                        type="monotone"
                        dataKey="won"
                        name="Revenue Won"
                        hide={!!hiddenSeries.won}
                        stroke={COLORS.indigo}
                        strokeWidth={2.2}
                        fill="url(#wonGrad)"
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="collected"
                        name="Collected Revenue"
                        hide={!!hiddenSeries.collected}
                        stroke={COLORS.success}
                        strokeWidth={2.2}
                        fill="url(#collectedGrad)"
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Panel>

              <Panel
                title="Sales Performance"
                subtitle="Switch metric to inspect"
                icon={BarChart3}
                action={
                  <select
                    value={salesMetric}
                    onChange={(e) => setSalesMetric(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#4F46E5]"
                  >
                    <option value="revenue">Monthly Revenue</option>
                    <option value="sales">Monthly Sales</option>
                    <option value="won">Deals Won</option>
                    <option value="lost">Deals Lost</option>
                  </select>
                }
              >
                {filteredRevenue.length === 0 ? (
                  <EmptyState text="No sales chart data available." />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={filteredRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={11} stroke="#64748B" />
                      <YAxis width={45} fontSize={11} stroke="#64748B" />
                      <Tooltip
                        formatter={(val) =>
                          salesMetric === 'won' || salesMetric === 'lost' ? val : money(val)
                        }
                      />
                      <RechartsBar
                        dataKey={salesBarKey}
                        name={salesMetric.toUpperCase()}
                        fill={salesMetric === 'lost' ? COLORS.danger : COLORS.cyan}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>
            </section>
            {/* 3. Revenue Statistics Chart + Sales Performance Bar Chart */}
            <section className="grid gap-6 xl:grid-cols-3">
              <Panel
                title="Revenue Statistics"
                subtitle="Revenue Won vs Collected Revenue"
                icon={TrendingUp}
                className="xl:col-span-2"
                action={
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#4F46E5]"
                    >
                      <option>Daily</option>
                      <option>Weekly</option>
                      <option>Monthly</option>
                      <option>Yearly</option>
                      <option>Custom Date Range</option>
                    </select>
                    {dateFilter === 'Custom Date Range' && (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="date"
                          value={customRange.start}
                          onChange={(e) => setCustomRange((r) => ({ ...r, start: e.target.value }))}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                        <input
                          type="date"
                          value={customRange.end}
                          onChange={(e) => setCustomRange((r) => ({ ...r, end: e.target.value }))}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs"
                        />
                      </div>
                    )}
                  </div>
                }
              >
                {filteredRevenue.length === 0 ? (
                  <EmptyState text="No revenue records found for this filter." />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={filteredRevenue}>
                      <defs>
                        <linearGradient id="wonGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.indigo} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.indigo} stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="collectedGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.success} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.success} stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={12} stroke="#64748B" />
                      <YAxis
                        fontSize={12}
                        stroke="#64748B"
                        tickFormatter={(v) => (v >= 1000 ? `$${Math.round(v / 1000)}K` : `$${v}`)}
                      />
                      <Tooltip formatter={(val) => money(val)} />
                      <Legend onClick={toggleLegend} />
                      <Area
                        type="monotone"
                        dataKey="won"
                        name="Revenue Won"
                        hide={!!hiddenSeries.won}
                        stroke={COLORS.indigo}
                        strokeWidth={2.2}
                        fill="url(#wonGrad)"
                        activeDot={{ r: 5 }}
                      />
                      <Area
                        type="monotone"
                        dataKey="collected"
                        name="Collected Revenue"
                        hide={!!hiddenSeries.collected}
                        stroke={COLORS.success}
                        strokeWidth={2.2}
                        fill="url(#collectedGrad)"
                        activeDot={{ r: 5 }}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </Panel>

              <Panel
                title="Sales Performance"
                subtitle="Switch metric to inspect"
                icon={BarChart3}
                action={
                  <select
                    value={salesMetric}
                    onChange={(e) => setSalesMetric(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#4F46E5]"
                  >
                    <option value="revenue">Monthly Revenue</option>
                    <option value="sales">Monthly Sales</option>
                    <option value="won">Deals Won</option>
                    <option value="lost">Deals Lost</option>
                  </select>
                }
              >
                {filteredRevenue.length === 0 ? (
                  <EmptyState text="No sales chart data available." />
                ) : (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={filteredRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="month" fontSize={11} stroke="#64748B" />
                      <YAxis fontSize={11} stroke="#64748B" />
                      <Tooltip
                        formatter={(val) =>
                          salesMetric === 'won' || salesMetric === 'lost' ? val : money(val)
                        }
                      />
                      <RechartsBar
                        dataKey={salesBarKey}
                        name={salesMetric.toUpperCase()}
                        fill={salesMetric === 'lost' ? COLORS.danger : COLORS.cyan}
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>
            </section>

            {/* 4. Invoices & Payments Overview */}
            <Panel
              title="Invoices & Payments Overview"
              subtitle={`Total invoices: ${invoices.length}`}
              icon={Receipt}
              action={
                <button
                  onClick={() => navigate('/invoices')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Open Invoices <ExternalLink size={12} />
                </button>
              }
            >
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-xs text-slate-500">Collected Amount</p>
                  <p className="mt-1 text-xl font-bold text-[#10B981]">{money(collectedTotal)}</p>
                  <p className="text-[11px] text-slate-400">Paid: {paidInvoices.length} · Partial: {partialInvoices.length}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-xs text-slate-500">Outstanding Balance</p>
                  <p className="mt-1 text-xl font-bold text-[#EF4444]">{money(outstandingTotal)}</p>
                  <p className="text-[11px] text-slate-400">Unpaid: {unpaidInvoices.length}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-xs text-slate-500">Overdue Invoices</p>
                  <p className="mt-1 text-xl font-bold text-[#F59E0B]">{overdueInvoices.length}</p>
                  <p className="text-[11px] text-slate-400">{money(sum(overdueInvoices, (i) => i.amount))}</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-3.5">
                  <p className="text-xs text-slate-500">Total Billed</p>
                  <p className="mt-1 text-xl font-bold text-[#111827]">{money(sum(invoices, (i) => i.amount))}</p>
                  <p className="text-[11px] text-slate-400">{invoices.length} invoices</p>
                </div>
              </div>
            </Panel>

            {/* 5. Sales Pipeline Overview */}
            <Panel
              title="Sales Pipeline Overview"
              subtitle="Click any stage to view filtered deals"
              icon={Briefcase}
              action={
                <button
                  onClick={() => navigate('/pipeline')}
                  className="text-xs font-semibold text-[#4F46E5] hover:underline"
                >
                  Full Pipeline
                </button>
              }
            >
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7">
                {pipelineStats.map((s) => (
                  <button
                    key={s.stage}
                    onClick={() => navigate(`/pipeline?stage=${encodeURIComponent(s.stage)}`)}
                    className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3 text-left transition hover:border-[#4F46E5] hover:bg-[#EEF2FF]/70"
                  >
                    <p className="text-xs font-semibold text-slate-600">{s.stage}</p>
                    <p className="mt-1 text-lg font-bold text-[#111827]">{s.count}</p>
                    <p className="text-xs font-medium text-[#4F46E5]">{money(s.value)}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{s.convPct}% share</p>
                  </button>
                ))}
              </div>
            </Panel>

            {/* 6. Lead Statistics & Conversion Funnel + 7. Lead Sources Analytics */}
            <section className="grid gap-6 xl:grid-cols-3">
              <Panel
                title="Lead Statistics & Conversion Funnel"
                subtitle="Progression from New to Won with drop-off rates"
                icon={Filter}
                className="xl:col-span-2"
              >
                {leads.length === 0 ? (
                  <EmptyState text="No leads available for funnel analytics." />
                ) : (
                  <div className="space-y-3">
                    {funnelData.map((row) => {
                      const pct = leads.length ? Math.round((row.count / leads.length) * 100) : 0
                      return (
                        <button
                          key={row.stage}
                          onClick={() => navigate(`/leads?status=${encodeURIComponent(row.stage)}`)}
                          className="w-full rounded-xl border border-slate-100 bg-[#F8FAFC] p-3 text-left transition hover:border-[#4F46E5]/40"
                        >
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[#111827]">{row.stage}</span>
                            <span className="text-slate-500">
                              <strong className="text-[#111827]">{row.count}</strong> leads · Conv:{' '}
                              <span className="text-[#10B981]">{row.conversionRate}%</span> · Drop:{' '}
                              <span className="text-[#EF4444]">{row.dropOffRate}%</span>
                            </span>
                          </div>
                          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${Math.max(row.count ? 8 : 0, pct)}%`, backgroundColor: row.color }}
                            />
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </Panel>

              <Panel
                title="Lead Sources Analytics"
                subtitle={`Total leads: ${leads.length}`}
                icon={PieChartIcon}
              >
                {leads.length === 0 ? (
                  <EmptyState text="No lead source breakdown yet." />
                ) : (
                  <>
                    <ResponsiveContainer width="100%" height={190}>
                      <PieChart>
                        <Pie
                          data={sourceStats.filter((s) => s.value > 0)}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={48}
                          outerRadius={76}
                          paddingAngle={2}
                          onClick={(entry) =>
                            navigate(`/leads?source=${encodeURIComponent(entry.name)}`)
                          }
                        >
                          {sourceStats
                            .filter((s) => s.value > 0)
                            .map((s) => (
                              <Cell key={s.name} fill={s.color} className="cursor-pointer" />
                            ))}
                        </Pie>
                        <Tooltip formatter={(val, name) => [`${val} leads`, name]} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="mt-2 space-y-1.5 text-xs">
                      {sourceStats.map((s) => (
                        <button
                          key={s.name}
                          onClick={() => navigate(`/leads?source=${encodeURIComponent(s.name)}`)}
                          className="flex w-full items-center justify-between rounded-lg px-2 py-1 hover:bg-slate-50"
                        >
                          <span className="flex items-center gap-2 text-slate-700">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                            {s.name}
                          </span>
                          <span className="font-semibold text-[#111827]">
                            {s.value} ({s.pct}%)
                          </span>
                        </button>
                      ))}
                    </div>
          </>
                )}
              </Panel>
            </section>

            {/* 8. Team Leaderboard and Performance Chart */}
            <section className="grid gap-6 xl:grid-cols-3">
              <Panel
                title="Team Performance Chart"
                subtitle="Employee Revenue vs Sales Target"
                icon={BarChart3}
                className="xl:col-span-2"
              >
                {teamStats.length === 0 ? (
                  <EmptyState text="No employee performance records found." />
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={teamStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" fontSize={12} stroke="#64748B" />
                      <YAxis fontSize={12} stroke="#64748B" tickFormatter={(v) => `$${Math.round(v / 1000)}K`} />
                      <Tooltip formatter={(val) => money(val)} />
                      <Legend />
                      <RechartsBar dataKey="revenue" name="Revenue" fill={COLORS.indigo} radius={[6, 6, 0, 0]} />
                      <RechartsBar dataKey="target" name="Target" fill={COLORS.cyan} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </Panel>

              <Panel title="Team Leaderboard" subtitle="Target achievement" icon={Trophy}>
                {teamStats.length === 0 ? (
                  <EmptyState text="No team members to rank." />
                ) : (
                  <div className="space-y-3.5">
                    {teamStats.slice(0, 5).map((m, i) => (
                      <div key={m.name}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-[#111827]">
                            #{i + 1} {m.name}
                          </span>
                          <span className="font-semibold text-[#4F46E5]">{money(m.revenue)}</span>
                        </div>
                        <ProgressBar
                          label={`${m.dealsWon} deals won · ${m.assignedLeads} leads`}
                          value={m.pct}
                          total={100}
                          text={`${m.pct}%`}
                          color={m.pct >= 80 ? COLORS.success : COLORS.indigo}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </section>

            {/* 9. Hot Deals & 10. Recent Leads */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel
                title="Hot Deals"
                subtitle="High-value & highest probability"
                icon={Flame}
                action={
                  <button onClick={() => navigate('/deals')} className="text-xs font-semibold text-[#4F46E5] hover:underline">
                    View All Deals
                  </button>
                }
              >
                {hotDeals.length === 0 ? (
                  <EmptyState text="No active deals found." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs text-slate-500">
                        <tr>
                          <th className="pb-2">Deal</th>
                          <th className="pb-2">Stage</th>
                          <th className="pb-2">Closing</th>
                          <th className="pb-2 text-right">Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {hotDeals.map((d) => (
                          <tr key={d.id} onClick={() => navigate('/deals')} className="cursor-pointer hover:bg-slate-50">
                            <td className="py-2.5">
                              <p className="font-medium text-[#111827]">{d.title}</p>
                              <p className="text-xs text-slate-500">
                                {d.company} · {d.probability ?? 0}% · {d.owner || 'Unassigned'}
                              </p>
                            </td>
                            <td className="py-2.5">
                              <span className="rounded-full bg-[#EEF2FF] px-2.5 py-0.5 text-xs font-medium text-[#4F46E5]">
                                {d.stage}
                              </span>
                            </td>
                            <td className="py-2.5 text-xs text-slate-500">{d.closeDate || '—'}</td>
                            <td className="py-2.5 text-right font-semibold text-[#111827]">{money(d.value)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>

              <Panel
                title="Recent Leads"
                subtitle="Latest captured leads"
                icon={UserPlus}
                action={
                  <button onClick={() => navigate('/leads')} className="text-xs font-semibold text-[#4F46E5] hover:underline">
                    View All Leads
                  </button>
                }
              >
                {filteredLeads.length === 0 ? (
                  <EmptyState text="No leads found." />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs text-slate-500">
                        <tr>
                          <th className="pb-2">Lead</th>
                          <th className="pb-2">Contact</th>
                          <th className="pb-2">Source</th>
                          <th className="pb-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredLeads.slice(0, 5).map((l) => (
                          <tr key={l.id} onClick={() => navigate('/leads')} className="cursor-pointer hover:bg-slate-50">
                            <td className="py-2.5">
                              <p className="font-medium text-[#111827]">{l.name || 'Unnamed'}</p>
                              <p className="text-xs text-slate-500">{l.company || '—'} · {l.owner || 'Unassigned'}</p>
                            </td>
                            <td className="py-2.5 text-xs text-slate-500">
                              <p>{l.email || '—'}</p>
                              <p>{l.phone || ''}</p>
                            </td>
                            <td className="py-2.5 text-xs text-slate-600">{normalizeSource(l.source)}</td>
                            <td className="py-2.5 text-right">
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                {l.status || 'New'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>
            </section>

            {/* 11. Tasks & Upcoming Meetings + 12. Upcoming Follow-ups */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel
                title="Tasks & Upcoming Meetings"
                subtitle={`${pendingTasks.length} pending · ${meetings.length} meetings`}
                icon={Calendar}
                action={
                  <button onClick={() => navigate('/tasks')} className="text-xs font-semibold text-[#4F46E5] hover:underline">
                    + New Task
                  </button>
                }
              >
                {tasks.length === 0 && meetings.length === 0 ? (
                  <EmptyState text="No tasks or meetings scheduled." />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {tasks.slice(0, 5).map((t) => (
                      <label key={t.id} className="flex cursor-pointer items-center gap-3 py-2 text-sm">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[#4F46E5]"
                          checked={!!t.done}
                          onChange={() =>
                            setTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                          }
                        />
                        <div className="min-w-0 flex-1">
                          <p className={t.done ? 'truncate text-slate-400 line-through' : 'truncate font-medium text-[#111827]'}>
                            {t.title}
                          </p>
                          <p className="text-xs text-slate-400">
                            {t.owner || 'Team'} · {t.priority || 'Normal'}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={12} /> {t.time || t.dueDate || 'Today'}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </Panel>

              <Panel
                title="Upcoming Follow-ups"
                subtitle="Calls, emails, WhatsApp & meetings"
                icon={PhoneCall}
              >
                {followUps.length === 0 ? (
                  <EmptyState text="No scheduled follow-ups." />
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {followUps.slice(0, 5).map((f) => (
                      <div key={f.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                        <div>
                          <p className="font-medium text-[#111827]">
                            {f.customerName} <span className="text-xs font-normal text-slate-500">· {f.company}</span>
                          </p>
                          <p className="text-xs text-slate-500">
                            {f.phone || '—'} · {f.type || 'Call'} · {f.dateTime || 'Scheduled'} · {f.owner || 'Unassigned'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => completeFollowUp(f.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-medium text-[#10B981] hover:bg-emerald-100"
                          >
                            <CheckCircle2 size={12} /> Done
                          </button>
                          <button
                            onClick={() => rescheduleFollowUp(f.id)}
                            className="rounded-lg border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-50"
                          >
                            Reschedule
                          </button>
                          <button
                            onClick={() => navigate('/customers')}
                            className="rounded-lg bg-[#EEF2FF] px-2 py-1 text-xs font-medium text-[#4F46E5] hover:bg-indigo-100"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </section>

            {/* 13. Overdue Tasks & 14. Recent Activities */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel
                title="Overdue Tasks"
                subtitle={`${overdueTasks.length} tasks past due date`}
                icon={AlertTriangle}
              >
                {overdueTasks.length === 0 ? (
                  <EmptyState text="No overdue tasks — great job!" />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-100 text-xs text-slate-500">
                        <tr>
                          <th className="pb-2">Task</th>
                          <th className="pb-2">Owner</th>
                          <th className="pb-2">Priority</th>
                          <th className="pb-2 text-right">Overdue</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {overdueTasks.slice(0, 5).map((t) => (
                          <tr key={t.id} onClick={() => navigate('/tasks')} className="cursor-pointer hover:bg-rose-50/40">
                            <td className="py-2 font-medium text-[#111827]">{t.title}</td>
                            <td className="py-2 text-xs text-slate-500">{t.owner || '—'}</td>
                            <td className="py-2">
                              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-[#F59E0B]">
                                {t.priority || 'High'}
                              </span>
                            </td>
                            <td className="py-2 text-right text-xs font-semibold text-[#EF4444]">
                              {t.daysOverdue}d overdue
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Panel>

              <Panel title="Recent Activities" subtitle="Audit & timeline feed" icon={Activity}>
                {uniqueActivities.length === 0 ? (
                  <EmptyState text="No recent activity logs." />
                ) : (
                  <div className="space-y-3">
                    {uniqueActivities.slice(0, 6).map((a) => (
                      <div key={a.id} className="border-l-2 border-[#4F46E5] pl-3 text-sm">
                        <p className="text-[#111827]">{a.text}</p>
                        <p className="text-xs text-slate-400">
                          {a.user ? `${a.user} · ` : ''}
                          {a.time}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>
            </section>

            {/* 15. Top Customers & 16. Top Products & Services */}
            <section className="grid gap-6 xl:grid-cols-2">
              <Panel title="Top Customers" subtitle="Highest won revenue" icon={Building2}>
                {topCustomers.length === 0 ? (
                  <EmptyState text="No customer revenue records found." />
                ) : (
                  <div className="divide-y divide-slate-100 text-sm">
                    {topCustomers.map((c) => (
                      <div key={c.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="font-medium text-[#111827]">{c.name}</p>
                          <p className="text-xs text-slate-500">
                            {c.dealsCount} deals · Last: {c.lastActivity}
                          </p>
                        </div>
                        <span className="font-semibold text-[#10B981]">{money(c.revenue)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Panel>

              {topProducts.length > 0 && (
                <Panel title="Top Products & Services" subtitle="Real sales & revenue" icon={Package}>
                  <div className="divide-y divide-slate-100 text-sm">
                    {topProducts.map((p) => (
                      <div key={p.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <p className="font-medium text-[#111827]">{p.name}</p>
                          <p className="text-xs text-slate-500">
                            {p.unitsSold ?? p.orders ?? 0} units sold
                          </p>
                        </div>
                        <span className="font-semibold text-[#4F46E5]">{money(p.revenue)}</span>
                      </div>
                    ))}
                  </div>
                </Panel>
              )}
            </section>
                   </>
        )}
      </main>

      <AiBot
        data={{ leads, customers, deals, tasks, followUps, invoices, meetings, products, target }}
      />
    </div>
  )
}

export default Dashboard