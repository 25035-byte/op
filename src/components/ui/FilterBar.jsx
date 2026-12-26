import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { countActive, filterOptions, reconcileFilters, setFilter } from '../../utils/filters'
import { useIsDesktop } from '../../hooks/useMediaQuery'
import Button from './Button'
import Field, { Select } from './Field'
import Modal from './Modal'
import SearchInput from './SearchInput'

const prune = (state) => Object.fromEntries(Object.entries(state).filter(([, v]) => v))

export default function FilterBar({ search, onSearch, searchPlaceholder, defs, source, state, onChange, resultLabel }) {
  const isDesktop = useIsDesktop()
  const [draft, setDraft] = useState(null)
  const active = countActive(defs, state)
  const labelOf = (def, value) => def.optionLabel?.(value) ?? value
  const reset = () => { onChange({}); onSearch('') }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput value={search} onChange={onSearch} placeholder={searchPlaceholder} className="flex-1 lg:max-w-xs lg:basis-44" />
        {isDesktop ? defs.map((def) => (
          <select
            key={def.key} aria-label={def.label} value={state[def.key] ?? ''}
            onChange={(e) => onChange(prune(setFilter(source, defs, state, def.key, e.target.value)))}
            className={`input w-auto !pr-7 [background-position:right_.4rem_center] ${state[def.key] ? 'max-w-[11.5rem] !border-primary-ink bg-primary-soft font-medium text-primary-ink' : 'max-w-[7.25rem]'}`}
          >
            <option value="">{def.label}</option>
            {filterOptions(source, defs, def.key, state).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )) : defs.length > 0 && (
          <Button variant="secondary" aria-haspopup="dialog" onClick={() => setDraft(state)}>
            <SlidersHorizontal size={16} aria-hidden="true" /> Filtres
            {active > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-semibold text-white">{active}<span className="sr-only"> actifs</span></span>}
          </Button>
        )}
      </div>

      <div className="flex min-h-6 flex-wrap items-center gap-2">
        <p role="status" className="mr-1 text-muted">{resultLabel}</p>
        {defs.filter((def) => state[def.key]).map((def) => (
          <button
            key={def.key} type="button" aria-label={`Retirer le filtre ${def.label} : ${labelOf(def, state[def.key])}`}
            onClick={() => onChange(prune(reconcileFilters(source, defs, { ...state, [def.key]: '' })))}
            className="inline-flex min-h-11 max-w-full items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 text-left font-medium text-primary-ink ring-inset hover:ring-1 hover:ring-primary-line lg:min-h-7"
          >
            <span className="min-w-0 break-words">{labelOf(def, state[def.key])}</span><X size={14} className="shrink-0" aria-hidden="true" />
          </button>
        ))}
        {(active > 0 || search) && <button type="button" onClick={reset} className="link min-h-11 px-1 lg:min-h-7">Réinitialiser</button>}
      </div>

      <Modal
        open={draft !== null} onClose={() => setDraft(null)} title="Filtres"
        footer={(
          <>
            <Button variant="secondary" onClick={() => setDraft({})}>Réinitialiser</Button>
            <Button onClick={() => { onChange(prune(draft)); setDraft(null) }}>Appliquer</Button>
          </>
        )}
      >
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
          {draft && defs.map((def) => (
            <Field key={def.key} label={def.label}>
              <Select
                value={draft[def.key] ?? ''} placeholder={def.allLabel ?? 'Tous'} options={filterOptions(source, defs, def.key, draft)}
                onChange={(e) => setDraft(setFilter(source, defs, draft, def.key, e.target.value))}
              />
            </Field>
          ))}
        </div>
      </Modal>
    </div>
  )
}
