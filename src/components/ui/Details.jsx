/** Liste d’informations « libellé : valeur » des fenêtres de détail. */
export default function Details({ rows }) {
  return (
    <dl className="divide-y divide-line">
      {rows.filter((r) => r && r[1] !== undefined && r[1] !== null && r[1] !== '').map(([label, value]) => (
        <div key={label} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
          <dt className="text-muted">{label}</dt>
          <dd className="break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
