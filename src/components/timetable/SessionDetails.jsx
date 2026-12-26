import { useRef } from 'react'
import { addDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PERIODS } from '../../constants/academic'
import { TYPE_TONES } from '../../utils/timetable'
import { detectCapacityIssue } from '../../utils/conflictDetection'
import Badge from '../ui/Badge'
import Button from '../ui/Button'
import Details from '../ui/Details'
import Modal from '../ui/Modal'

export default function SessionDetails({ item, weekStart, data, canManage, onClose, onEdit, onDelete }) {
  // Conserve le contenu pendant l’animation de fermeture.
  const last = useRef(item)
  if (item) last.current = item
  const shown = last.current
  if (!shown) return null
  const isSession = shown.kind === 'session'
  const capacity = isSession || shown.kind === 'exam' ? detectCapacityIssue(shown, data) : null
  const page = shown.kind === 'exam' ? '/examens' : shown.kind === 'defense' ? '/evenements?onglet=soutenances' : '/evenements?onglet=evenements'

  return (
    <Modal
      open={Boolean(item)} onClose={onClose} title={shown.title}
      footer={isSession && canManage ? (
        <>
          <Button variant="secondary" className="text-danger-ink" onClick={() => onDelete(shown)}><Trash2 size={16} aria-hidden="true" /> Supprimer</Button>
          <Button onClick={() => onEdit(shown)}><Pencil size={16} aria-hidden="true" /> Modifier</Button>
        </>
      ) : !isSession && <Link to={page} className="btn btn-secondary">{shown.kind === 'exam' ? 'Ouvrir les examens' : 'Ouvrir les événements'}</Link>}
    >
      <div className="mb-2 flex flex-wrap gap-1.5">
        <Badge tone={TYPE_TONES[shown.type]}>{shown.type}</Badge>
        {!isSession && shown.category !== shown.type && <Badge>{shown.category}</Badge>}
        {shown.code && <Badge>{shown.code}</Badge>}
      </div>
      <Details rows={[
        ['Date', <span key="d" className="inline-block first-letter:uppercase">{format(shown.openedDate ?? addDays(weekStart, shown.day), 'EEEE d MMMM yyyy', { locale: fr })}</span>],
        ['Horaire', `${shown.start}–${shown.end}${shown.period !== undefined ? ` (${PERIODS[shown.period]?.code})` : ''}`],
        !isSession && ['Matière', shown.courseName],
        ['Salle', shown.roomName && `${shown.roomName}${shown.roomCapacity ? ` · ${shown.roomCapacity} places` : ''}`],
        ['Groupe', shown.groupName && `${shown.groupName}${shown.groupSize ? ` · ${shown.groupSize} étudiants` : ''}`],
        [shown.kind === 'event' ? 'Organisateur' : shown.kind === 'defense' ? 'Encadrant' : 'Enseignant', shown.teacherName],
        ['Niveau', [shown.levelCode, shown.specialtyCode, shown.semester].filter(Boolean).join(' · ')],
        ['Notes', shown.notes],
      ]} />
      {capacity && <p className="mt-3 rounded-lg bg-warning-soft p-3 text-warning-ink"><strong className="font-semibold">{capacity.title} :</strong> {capacity.message}</p>}
    </Modal>
  )
}
