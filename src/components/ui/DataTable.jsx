import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { plural } from '../../utils/text'
import { IconButton } from './Button'

const PAGE_SIZE = 15

function Pagination({ page, pages, total, onPage }) {
  if (pages < 2) return null
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-3 text-muted">
      <span className="tabular-nums">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} sur {total}</span>
      <div className="flex items-center gap-1">
        <IconButton label="Page précédente" icon={ChevronLeft} disabled={page === 1} onClick={() => onPage(page - 1)} />
        <span className="px-1 tabular-nums">Page {page} / {pages}</span>
        <IconButton label="Page suivante" icon={ChevronRight} tipSide="end" disabled={page === pages} onClick={() => onPage(page + 1)} />
      </div>
    </nav>
  )
}

/**
 * Tableau triable sur ordinateur, cartes sur téléphone et tablette.
 * columns : [{ key, header, render, sort?, align?, wrap? }]
 * card(row) : { title, badges, lines } pour la version carte.
 */
export default function DataTable({ caption, rows, columns, card, onOpen, rowActions, cardMenu, defaultSort = null }) {
  const hasTableRoom = useMediaQuery('(min-width: 1280px)')
  const [sort, setSort] = useState(defaultSort)
  const [requestedPage, setPage] = useState(1)

  const sorted = useMemo(() => {
    const column = columns.find((c) => c.key === sort?.key)
    if (!column?.sort) return rows
    const factor = sort.desc ? -1 : 1
    return [...rows].sort((a, b) => {
      const x = column.sort(a)
      const y = column.sort(b)
      return factor * (typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''), 'fr', { numeric: true, sensitivity: 'base' }))
    })
  }, [rows, columns, sort])

  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const page = Math.min(requestedPage, pages)
  const visible = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const pager = <Pagination page={page} pages={pages} total={sorted.length} onPage={setPage} />

  if (!hasTableRoom) {
    return (
      <>
        <ul aria-label={caption} className="grid gap-3 md:grid-cols-2">
          {visible.map((row) => {
            const { title, badges, lines, tone } = card(row)
            const menu = cardMenu?.(row)
            return (
              <li key={row.id} className="panel relative min-w-0">
                <button type="button" onClick={() => onOpen(row)} className="block h-full w-full rounded-xl p-4 text-left active:bg-subtle" aria-haspopup="dialog">
                  <span className={`block break-words text-base font-semibold leading-snug ${menu ? 'pr-10' : ''} ${tone ?? ''}`}>{title}</span>
                  {lines.filter(Boolean).map((line, i) => <span key={i} className="mt-1 block break-words text-muted">{line}</span>)}
                  {badges && <span className="mt-3 flex flex-wrap gap-1.5">{badges}</span>}
                </button>
                {menu && <div className="absolute right-1.5 top-1.5">{menu}</div>}
              </li>
            )
          })}
        </ul>
        {pager}
      </>
    )
  }

  return (
    <>
      <div className="panel">
        <table className="w-full text-left">
          <caption className="sr-only">{caption} — {plural(sorted.length, 'ligne')}</caption>
          <thead>
            <tr>
              {columns.map((c, i) => {
                const direction = sort?.key === c.key ? (sort.desc ? 'descending' : 'ascending') : 'none'
                const Icon = direction === 'none' ? ChevronsUpDown : direction === 'ascending' ? ArrowUp : ArrowDown
                return (
                  <th
                    key={c.key} scope="col" aria-sort={c.sort ? direction : undefined}
                    className={`sticky top-0 z-10 border-b border-line bg-subtle px-3 py-2 text-[13px] font-medium text-muted ${i === 0 ? 'rounded-tl-xl pl-5' : ''} ${!rowActions && i === columns.length - 1 ? 'rounded-tr-xl' : ''} ${c.align === 'right' ? 'text-right' : ''}`}
                  >
                    {c.sort ? (
                      <button type="button" className="-mx-1 inline-flex min-h-7 items-center gap-1 rounded px-1 hover:text-ink" onClick={() => { setPage(1); setSort({ key: c.key, desc: direction === 'ascending' }) }}>
                        {c.header}<Icon size={13} className={direction === 'none' ? 'opacity-50' : 'text-primary-ink'} aria-hidden="true" />
                      </button>
                    ) : c.header}
                  </th>
                )
              })}
              {rowActions && <th scope="col" className="sticky top-0 z-10 rounded-tr-xl border-b border-line bg-subtle px-3 py-2"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-b border-line transition-colors last:border-0 hover:bg-subtle/60">
                {columns.map((c, i) => (
                  <td key={c.key} className={`px-3 py-3 align-middle ${i === 0 ? 'pl-5' : ''} ${c.align === 'right' ? 'text-right tabular-nums' : ''} ${c.nowrap ? 'whitespace-nowrap' : ''} ${c.strong ? 'font-medium text-ink' : 'text-muted'}`}>
                    {c.opens ? <button type="button" aria-haspopup="dialog" onClick={() => onOpen(row)} className="rounded text-left font-medium text-ink underline-offset-4 hover:text-primary-ink hover:underline">{c.render(row)}</button> : c.render(row)}
                  </td>
                ))}
                {rowActions && <td className="whitespace-nowrap px-3 py-1.5 text-right">{rowActions(row)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pager}
    </>
  )
}
