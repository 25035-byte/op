import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { fetchDataset, insertRecord, resetDemoData } from '../lib/repository'
import { isSupabaseConfigured } from '../services/supabase'
import { persistScheduleEntry, removeScheduleEntry } from '../services/scheduleService'
import { persistExamination, removeExamination } from '../services/examService'
import { persistEvent, persistDefense, removeEvent, removeDefense } from '../services/eventService'
import { saveCatalogEntity, removeCatalogEntity } from '../services/catalogService'
import { useAuth } from './AuthContext'
import { formatConflictMessage } from '../utils/conflictDetection'

const DataContext = createContext(null)

export function DataProvider({ children }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  const reload = useCallback(async () => {
    const dataset = await fetchDataset()
    setData(dataset)
    return dataset
  }, [])

  useEffect(() => {
    let active = true
    fetchDataset()
      .then((dataset) => { if (active) setData(dataset) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const actor = user?.fullName ?? 'Scolarité SupNum'

  const logActivity = useCallback(async (action, entityType, entityLabel) => {
    try {
      await insertRecord('activityLogs', {
        action,
        entityType,
        entityLabel,
        actor,
        createdAt: new Date().toISOString(),
      })
    } catch {
      toast.warning('Action enregistrée, mais le journal d’activité n’a pas pu être mis à jour.')
    }
  }, [actor])

  const reportConflicts = useCallback((conflicts) => {
    const unique = conflicts.filter((c, i, arr) => arr.findIndex((x) => x.title === c.title) === i)
    toast.error(unique[0].title, {
      description: formatConflictMessage(unique),
      duration: 7000,
    })
  }, [])

  const runMutation = useCallback(async (fn, { success, entityType, entityLabel, conflictLabel }) => {
    try {
      const result = await fn()
      if (!result.ok) {
        reportConflicts(result.conflicts)
        return result
      }
      await logActivity(conflictLabel ?? success, entityType, entityLabel)
      await reload()
      toast.success(success)
      return result
    } catch (err) {
      toast.error('Erreur d’enregistrement', { description: err.message })
      return { ok: false, conflicts: [{ title: err.message, message: err.message }] }
    }
  }, [logActivity, reload, reportConflicts])

  const saveEntry = useCallback((candidate, label) =>
    runMutation(
      async () => {
        const current = data ?? await fetchDataset()
        return persistScheduleEntry(candidate, current)
      },
      {
        success: candidate.id ? 'Séance mise à jour.' : 'Nouveau créneau ajouté.',
        entityType: 'Seance',
        entityLabel: label ?? 'Séance',
      },
    ), [data, runMutation])

  const deleteEntry = useCallback((id, label) =>
    runMutation(
      async () => { await removeScheduleEntry(id); return { ok: true } },
      { success: 'Créneau supprimé.', entityType: 'Seance', entityLabel: label ?? 'Séance', conflictLabel: 'Suppression' },
    ), [runMutation])

  const saveExam = useCallback((candidate, label) =>
    runMutation(
      async () => {
        const current = data ?? await fetchDataset()
        return persistExamination(candidate, current)
      },
      { success: candidate.id ? 'Examen mis à jour.' : 'Examen planifié.', entityType: 'Examen', entityLabel: label ?? 'Examen' },
    ), [data, runMutation])

  const deleteExam = useCallback((id, label) =>
    runMutation(
      async () => { await removeExamination(id); return { ok: true } },
      { success: 'Examen supprimé.', entityType: 'Examen', entityLabel: label ?? 'Examen', conflictLabel: 'Suppression' },
    ), [runMutation])

  const saveEvent = useCallback((candidate, label) =>
    runMutation(
      async () => {
        const current = data ?? await fetchDataset()
        return persistEvent(candidate, current)
      },
      { success: candidate.id ? 'Événement mis à jour.' : 'Événement créé.', entityType: 'Événement', entityLabel: label ?? 'Événement' },
    ), [data, runMutation])

  const saveDefense = useCallback((candidate, label) =>
    runMutation(
      async () => {
        const current = data ?? await fetchDataset()
        return persistDefense(candidate, current)
      },
      { success: candidate.id ? 'Soutenance mise à jour.' : 'Soutenance planifiée.', entityType: 'Soutenance', entityLabel: label ?? 'Soutenance' },
    ), [data, runMutation])

  const deleteEvent = useCallback((id, label, isDefense = false) =>
    runMutation(
      async () => { if (isDefense) await removeDefense(id); else await removeEvent(id); return { ok: true } },
      { success: isDefense ? 'Soutenance supprimée.' : 'Événement supprimé.', entityType: isDefense ? 'Soutenance' : 'Événement', entityLabel: label ?? 'Événement', conflictLabel: 'Suppression' },
    ), [runMutation])

  const saveEntity = useCallback(async (collection, payload, label) =>
    runMutation(
      async () => { const record = await saveCatalogEntity(collection, payload); return { ok: true, record } },
      {
        success: payload.id ? 'Élément mis à jour.' : 'Élément ajouté.',
        entityType: collection,
        entityLabel: label ?? payload.name ?? payload.code ?? 'Élément',
        conflictLabel: payload.id ? 'Mise à jour' : 'Création',
      },
    ), [runMutation])

  const deleteEntity = useCallback(async (collection, id, label) =>
    runMutation(
      async () => { await removeCatalogEntity(collection, id); return { ok: true } },
      { success: 'Élément supprimé.', entityType: collection, entityLabel: label ?? 'Élément', conflictLabel: 'Suppression' },
    ), [runMutation])

  const resetDemo = useCallback(async () => {
    const fresh = resetDemoData()
    setData(fresh)
    toast.success('Données de démonstration réinitialisées.')
    return fresh
  }, [])

  return (
    <DataContext.Provider value={{
      data, loading, error, reload, mode: isSupabaseConfigured ? 'supabase' : 'local',
      saveEntry, deleteEntry, saveExam, deleteExam, saveEvent, saveDefense, deleteEvent,
      saveEntity, deleteEntity, resetDemo,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => useContext(DataContext)
