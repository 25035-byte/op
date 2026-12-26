import { useState } from 'react'
import { Download, Ellipsis } from 'lucide-react'
import { toast } from 'sonner'
import Button, { IconButton } from './Button'
import Menu from './Menu'
import { toFrenchError } from '../../utils/errors'

/** `formats` : [{ label, hint, icon, run }] */
export default function ExportMenu({ formats, disabled, compact = false }) {
  const [busy, setBusy] = useState(false)
  const run = async (format) => {
    setBusy(true)
    try {
      await format.run()
      toast.success(`Export ${format.label} téléchargé.`, format.done ? { description: format.done } : undefined)
    } catch (err) {
      toast.error('L’export a échoué', { description: toFrenchError(err) })
    } finally {
      setBusy(false)
    }
  }
  return (
    <Menu
      label="Formats d’export"
      items={formats.map((f) => ({ ...f, onSelect: () => run(f) }))}
      trigger={(props) => (compact ? (
        <IconButton variant="secondary" icon={Download} label="Exporter" tipSide="end" disabled={busy || disabled} {...props} />
      ) : (
        <Button variant="secondary" loading={busy} disabled={disabled} {...props}>
          {!busy && <Download size={16} aria-hidden="true" />} Exporter
        </Button>
      ))}
    />
  )
}

export function RowMenu({ label, items }) {
  return <Menu label={label} items={items} trigger={(props) => <IconButton icon={Ellipsis} label={label} tipSide="end" {...props} />} />
}
