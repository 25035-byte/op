import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { DAYS, SESSION_TYPES } from '../../constants/academic'
import { useTheme } from '../../context/ThemeContext'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { plural } from '../../utils/text'

const COLORS = {
  light: { bar: '#5137C9', soft: '#A99CE6', grid: '#E2E8F0', text: '#475569', Cours: '#5137C9', TD: '#047857', TP: '#B45309' },
  dark: { bar: '#8E7BF0', soft: '#5B4EA6', grid: '#2A3349', text: '#A3AEC3', Cours: '#8E7BF0', TD: '#1FA97C', TP: '#D9822B' },
}

function DayTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const { name, total } = payload[0].payload
  return <div className="rounded-lg border border-line bg-surface px-3 py-2 shadow-pop"><p className="text-muted">{name}</p><p className="font-semibold">{plural(total, 'séance')}</p></div>
}

export default function DashboardCharts({ entries, today }) {
  const { theme } = useTheme()
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const c = COLORS[theme]
  const byDay = DAYS.map((d) => ({ id: d.id, name: d.label, short: d.short, total: entries.filter((e) => Number(e.day) === d.id).length }))
  const byType = SESSION_TYPES.map((type) => ({ type, total: entries.filter((e) => e.sessionType === type).length }))
  const total = entries.length
  const tick = { fontSize: 12, fill: c.text }

  return (
    <section aria-label="Répartition des séances" className="panel grid divide-y divide-line lg:grid-cols-[2fr_1fr] lg:divide-x lg:divide-y-0">
      <div className="min-w-0 p-4 lg:p-5">
        <h2 className="section-title">Séances par jour</h2>
        <div className="mt-3 h-48 lg:h-52" role="img" aria-label={byDay.map((d) => `${d.name} : ${d.total}`).join(', ')}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDay} margin={{ top: 6, right: 4, left: -28, bottom: 0 }}>
              <CartesianGrid stroke={c.grid} vertical={false} />
              <XAxis dataKey="short" tick={tick} axisLine={false} tickLine={false} interval={0} />
              <YAxis allowDecimals={false} tick={tick} axisLine={false} tickLine={false} />
              <Tooltip content={<DayTooltip />} cursor={{ fill: c.grid, opacity: 0.45 }} />
              <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={!reduced} animationDuration={250}>
                {byDay.map((d) => <Cell key={d.id} fill={d.id === today || today > 5 ? c.bar : c.soft} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {today <= 5 && <p className="mt-1 text-[13px] text-muted">Aujourd’hui est en couleur pleine.</p>}
      </div>
      <div className="p-4 lg:p-5">
        <h2 className="section-title">Types de séances</h2>
        <ul className="mt-4 space-y-4">
          {byType.map(({ type, total: count }) => (
            <li key={type}>
              <p className="flex justify-between gap-2"><span className="font-medium">{type}</span><span className="tabular-nums text-muted">{count} · {total ? Math.round((count / total) * 100) : 0} %</span></p>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${total ? (count / total) * 100 : 0}%`, background: c[type] }} /></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
