import React, { useMemo, useState } from 'react'
import { Sparkles } from 'lucide-react'

const PALETTE = ['#4F46E5', '#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#64748B']

const money = (n) => '$' + Math.round(n).toLocaleString()

export default function ProfitFlow({ deals = [], leads = [], customers = [], invoices = [], products = [] }) {
  const [hovered, setHovered] = useState(null)

  // One circle per CRM page that sends data
  const { sources, total, outstanding } = useMemo(() => {
    const sum = (list, get) => list.reduce((t, x) => t + (Number(get(x)) || 0), 0)
    const won = sum(deals.filter((d) => d.stage === 'Won'), (d) => d.value)
    const open = sum(deals.filter((d) => d.stage !== 'Won' && d.stage !== 'Lost'), (d) => d.value)
    const billed = sum(invoices, (i) => i.amount)
    const collected = sum(invoices, (i) =>
      i.status === 'Paid' ? i.paidAmount ?? i.amount : i.status === 'Partial' ? i.paidAmount : 0
    )
    const due = sum(invoices.filter((i) => i.status !== 'Paid'), (i) => i.balanceDue ?? i.amount - (i.paidAmount || 0))

    const pages = [
      { name: 'Deals', text: money(won), note: 'won' },
      { name: 'Sales Pipeline', text: money(open), note: 'open' },
      { name: 'Invoices', text: money(billed), note: 'billed' },
      { name: 'Payments', text: money(collected), note: 'received' },
      { name: 'Products', text: money(sum(products, (p) => p.revenue)), note: 'revenue' },
      { name: 'Leads', text: leads.length, note: 'records' },
      { name: 'Customers', text: customers.length, note: 'accounts' },
    ]

    return {
      total: won,
      outstanding: due,
      sources: pages.map((page, i) => ({ ...page, color: PALETTE[i] })),
    }
  }, [deals, leads, customers, invoices, products])

  // Same flow, different shape for phone and desktop
  const renderFlow = ({ w, h, cy, rx, ry, center, r, dot, scale, line, shade, max }) => {
    const cx = w / 2
    const nodes = sources.map((s, i) => {
      const angle = (i / sources.length) * Math.PI * 2 - Math.PI / 2
      const x = cx + Math.cos(angle) * rx
      const y = cy + Math.sin(angle) * ry
      // Control point bends the line a little
      const mx = (x + cx) / 2 - Math.sin(angle) * 30
      const my = (y + cy) / 2 + Math.cos(angle) * 30
      return { ...s, x, y, path: `M ${x} ${y} Q ${mx} ${my} ${cx} ${cy}` }
    })

    return (
          <svg viewBox={`0 0 ${w} ${h}`} className={`mx-auto w-full ${max}`} role="img" aria-label={`Total won revenue ${money(total)}`}>
            {nodes.map((s, i) => {
              const faded = hovered && hovered !== s.name
              const duration = 20 + i * 0.4
              return (
                <g key={s.name} opacity={faded ? 0.2 : 1} className="transition-opacity">
                  <path d={s.path} fill="none" stroke={s.color} strokeOpacity={shade} strokeWidth={line} />
                  {[0, 1, 2].map((n) => (
                    <circle key={n} r={dot} fill={s.color} opacity="0" className="motion-reduce:hidden">
                      <animateMotion path={s.path} dur={`${duration}s`} begin={`${(n * duration) / 3}s`} repeatCount="indefinite" />
                      <set attributeName="opacity" to="1" begin={`${(n * duration) / 3}s`} />
                    </circle>
                  ))}
                </g>
              )
            })}

            {/* Center: profit */}
            <circle cx={cx} cy={cy} r={center + 14} fill="#4F46E5" opacity="0.1" />
            <circle cx={cx} cy={cy} r={center} fill="#111827" stroke="#4F46E5" strokeWidth="4" />
       <text x={cx} y={cy - (center < 60 ? 14 : 20)} textAnchor="middle" fontSize={center < 60 ? 11 : 15} fill="#CBD5E1">
  Total Profit
</text>
<text
  x={cx}
  y={cy + (center < 60 ? 7 : 11)}
  textAnchor="middle"
  fontSize={money(total).length > 8 ? (center < 60 ? 14 : 21) : center < 60 ? 19 : 28}
  fontWeight="700"
  fill="#FFFFFF"
>
  {money(total)}
</text>
<text x={cx} y={cy + (center < 60 ? 25 : 36)} textAnchor="middle" fontSize={center < 60 ? 9 : 12} fill="#06B6D4">
  From won deals
</text>
            {/* Source circles */}
            {nodes.map((s) => (
              <g
                key={s.name}
                onMouseEnter={() => setHovered(s.name)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
                opacity={hovered && hovered !== s.name ? 0.35 : 1}
              >
                <circle cx={s.x} cy={s.y} r={r} fill="#FFFFFF" stroke={s.color} strokeWidth="3" />
                <text x={s.x} y={s.y - 15 * scale} textAnchor="middle" fontSize={11 * scale} fill="#64748B">{s.name}</text>
                <text x={s.x} y={s.y + 6 * scale} textAnchor="middle" fontSize={15 * scale} fontWeight="700" fill="#111827">{s.text}</text>
                <text x={s.x} y={s.y + 25 * scale} textAnchor="middle" fontSize={11 * scale} fontWeight="600" fill={s.color}>{s.note}</text>
              </g>
            ))}
          </svg>
    )
  }

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#111827]">Profit Flow</h3>
          <p className="text-xs text-slate-500">Live data from your CRM pages</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#10B981]">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#10B981]" /> Live
        </span>
      </div>

      <div className="rounded-xl bg-[#F8FAFC] py-2 lg:hidden">
        {renderFlow({ w: 360, h: 352, cy: 180, rx: 139, ry: 139, center: 50, r: 38, dot: 5, scale: 0.82, line: 3, shade: 0.7, max: 'max-w-md' })}
      </div>
      <div className="hidden rounded-xl bg-[#F8FAFC] lg:block">
        {renderFlow({ w: 800, h: 500, cy: 250, rx: 310, ry: 185, center: 76, r: 50, dot: 5, scale: 1, line: 2, shade: 0.3, max: 'max-w-4xl' })}
      </div>

      <p className="mt-3 flex items-center gap-2 rounded-xl bg-[#EEF2FF] px-3 py-2 text-sm text-[#111827]">
        <Sparkles size={16} className="shrink-0 text-[#4F46E5]" />
        <span className="min-w-0 break-words">
          <strong>AI Insight:</strong> {money(outstanding)} is still outstanding in invoices.
        </span>
      </p>
    </section>
  )
}