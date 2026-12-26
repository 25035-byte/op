import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts'
import { DAYS, PERIODS } from '../../constants/academic'

const COLORS = ['#5137c9', '#159b70', '#bd3150', '#6b55df', '#f59e0b']

export default function DashboardCharts({ entries }) {
  const byDay = DAYS.map((d) => ({
    name: d.short,
    Séances: entries.filter((e) => Number(e.day) === d.id).length,
  }))
  const byType = ['Cours', 'TD', 'TP'].map((t) => ({
    name: t,
    value: entries.filter((e) => e.sessionType === t).length,
  }))
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="surface p-4 lg:col-span-2">
        <h2 className="text-[12px] font-extrabold text-navy">Répartition des séances par jour</h2>
        <p className="mt-0.5 text-[10px] text-muted">Volume horaire hebdomadaire ({PERIODS.length} créneaux / jour)</p>
        <div className="mt-4 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byDay} margin={{ top: 4, right: 8, left: -22, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eef1f6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#7c8799' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e5eaf1', fontSize: 11 }} />
              <Bar dataKey="Séances" fill="#5137c9" radius={[5, 5, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="surface p-4">
        <h2 className="text-[12px] font-extrabold text-navy">Types de séances</h2>
        <p className="mt-0.5 text-[10px] text-muted">Cours, travaux dirigés et pratiques</p>
        <div className="mt-2 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={byType} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={3}>
                {byType.map((entry, i) => <Cell key={entry.name} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e5eaf1', fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
