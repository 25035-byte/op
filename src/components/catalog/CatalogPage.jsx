import { useMemo, useState } from 'react'
import { FileSpreadsheet, FileText, Pencil, Plus, SearchX, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { canManageAcademicData } from '../../services/authService'
import { useStoredState } from '../../hooks/useStoredState'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import { exportToExcel, exportToPDF } from '../../utils/exportUtils'
import { applyFilters, countActive, reconcileFilters } from '../../utils/filters'
import { matchesSearch, plural } from '../../utils/text'
import Button, { IconButton } from '../ui/Button'
import ConfirmDialog from '../ui/ConfirmDialog'
import DataTable from '../ui/DataTable'
import Details from '../ui/Details'
import ExportMenu, { RowMenu } from '../ui/ExportMenu'
import FilterBar from '../ui/FilterBar'
import Modal from '../ui/Modal'
import PageHeader from '../ui/PageHeader'
import { EmptyState } from '../ui/States'

/**
 * Page de catalogue commune (matières, groupes, enseignants, salles, examens, événements) :
 * recherche, filtres liés, tableau ou cartes, détail, export, ajout, modification et suppression.
 */
export default function CatalogPage({
  storageKey, title, subtitle, noun, items, searchText, searchPlaceholder, filters = [], columns, card, defaultSort,
  detailRows, detailActions, exportConfig, extraExports = [], addLabel, Form, formProps, onDelete, deleteTitle, deleteText, blockedBy = () => '',
  toolbar, startOpen = false, emptyIcon,
}) {
  const { user } = useAuth()
  const isDesktop = useIsDesktop()
  const canManage = canManageAcademicData(user?.role)
  const [storedFilters, setFilters] = useStoredState(`${storageKey}-filtres`, {})
  const [search, setSearch] = useStoredState(`${storageKey}-recherche`, '')
  const term = useDebouncedValue(search)
  const [form, setForm] = useState(startOpen && canManage ? { item: null } : null)
  const [detail, setDetail] = useState(null)
  const [target, setTarget] = useState(null)

  const active = useMemo(() => reconcileFilters(items, filters, storedFilters), [items, filters, storedFilters])
  const rows = useMemo(
    () => applyFilters(items, filters, active).filter((item) => matchesSearch(searchText(item), term)),
    [items, filters, active, term, searchText],
  )

  const nounPlural = noun[1]
  const formats = [
    { label: 'PDF', hint: 'Document à imprimer', icon: FileText, run: () => exportToPDF(exportConfig.title, exportConfig.headers, rows.map(exportConfig.row), `${exportConfig.file}.pdf`) },
    { label: 'Excel', hint: 'Tableau modifiable', icon: FileSpreadsheet, run: () => exportToExcel(exportConfig.headers, rows.map(exportConfig.row), `${exportConfig.file}.xlsx`, exportConfig.sheet) },
    ...extraExports.map((format) => ({ ...format, run: () => format.run(rows) })),
  ]
  const edit = (item) => { setDetail(null); setForm({ item }) }
  const askDelete = (item) => { setDetail(null); setTarget(item) }
  const nameOf = (item) => card(item).title
  const blocker = target ? blockedBy(target) : ''
  const shownDetail = detail?.item

  return (
    <>
      <PageHeader
        title={title} subtitle={subtitle}
        actions={(
          <>
            <ExportMenu formats={formats} disabled={!rows.length} />
            {canManage && <Button onClick={() => setForm({ item: null })}><Plus size={16} aria-hidden="true" /> {addLabel}</Button>}
          </>
        )}
      />
      <div className="space-y-4 p-4 lg:px-8 lg:pt-5">
        {toolbar}
        <FilterBar
          search={search} onSearch={setSearch} searchPlaceholder={isDesktop ? searchPlaceholder : 'Rechercher…'}
          defs={filters} source={items} state={active} onChange={setFilters} resultLabel={plural(rows.length, noun[0], nounPlural)}
        />
        {rows.length ? (
          <DataTable
            caption={title} rows={rows} columns={columns} card={card} defaultSort={defaultSort} onOpen={(item) => setDetail({ item, open: true })}
            rowActions={canManage ? (item) => (
              <>
                <IconButton label="Modifier" icon={Pencil} size={16} aria-label={`Modifier ${nameOf(item)}`} onClick={() => edit(item)} />
                <IconButton label="Supprimer" icon={Trash2} size={16} tipSide="end" aria-label={`Supprimer ${nameOf(item)}`} className="hover:!bg-danger-soft hover:!text-danger-ink" onClick={() => askDelete(item)} />
              </>
            ) : undefined}
            cardMenu={canManage ? (item) => (
              <RowMenu label={`Actions pour ${nameOf(item)}`} items={[
                { label: 'Modifier', icon: Pencil, onSelect: () => edit(item) },
                { label: 'Supprimer', icon: Trash2, danger: true, onSelect: () => askDelete(item) },
              ]} />
            ) : undefined}
          />
        ) : (
          <EmptyState
            className="panel" icon={items.length ? SearchX : emptyIcon}
            title={items.length ? 'Aucun résultat' : `Aucun élément pour l’instant`}
            description={items.length ? 'Modifiez votre recherche ou retirez un filtre.' : canManage ? `Utilisez « ${addLabel} » pour commencer.` : 'Le contenu apparaîtra ici dès qu’il sera publié.'}
            action={items.length > 0 && (countActive(filters, active) > 0 || term) && <button type="button" className="link min-h-11" onClick={() => { setFilters({}); setSearch('') }}>Réinitialiser les filtres</button>}
          />
        )}
      </div>

      <Modal
        open={Boolean(detail?.open)} onClose={() => setDetail((d) => ({ ...d, open: false }))} title={shownDetail ? nameOf(shownDetail) : ''}
        footer={shownDetail && canManage && (
          <>
            <Button variant="secondary" className="text-danger-ink" onClick={() => askDelete(shownDetail)}><Trash2 size={16} aria-hidden="true" /> Supprimer</Button>
            <Button onClick={() => edit(shownDetail)}><Pencil size={16} aria-hidden="true" /> Modifier</Button>
          </>
        )}
      >
        {shownDetail && <><Details rows={detailRows(shownDetail)} />{detailActions?.(shownDetail)}</>}
      </Modal>

      <Form open={Boolean(form)} onClose={() => setForm(null)} {...formProps(form?.item ?? null)} />

      <ConfirmDialog
        open={Boolean(target)} onClose={() => setTarget(null)} blocked={Boolean(blocker)}
        title={blocker ? 'Suppression impossible' : deleteTitle}
        message={!target ? '' : blocker
          ? `« ${nameOf(target)} » est encore utilisé par : ${blocker}. Modifiez ou supprimez d’abord ces éléments.`
          : `« ${nameOf(target)} » ${deleteText}`}
        onConfirm={async () => { await onDelete(target); setTarget(null) }}
      />
    </>
  )
}
