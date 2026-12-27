import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { DAYS, PERIODS } from '../constants/academic'
import { getTeacherName } from '../services/teacherService'
import { getRoomName } from '../services/classroomService'

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function toCsv(rows) {
  return '\uFEFF' + rows.map((row) =>
    row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';'),
  ).join('\r\n')
}

function resolvePeriods(dataset) {
  const source = dataset?.periods?.length ? dataset.periods : PERIODS
  return [...source].sort((a, b) => Number(a.id) - Number(b.id))
}

export function scheduleRows(entries, dataset) {
  const periods = resolvePeriods(dataset)
  return entries.map((e) => {
    const course = dataset.courses.find((c) => c.id === e.courseId)
    const period = periods.find((p) => Number(p.id) === Number(e.period))
    return [
      getTeacherName(dataset.teachers, e.teacherId),
      DAYS.find((d) => d.id === Number(e.day))?.label ?? '',
      period?.code ?? '',
      period?.label ?? `${period?.start ?? ''}–${period?.end ?? ''}`,
      dataset.groups.find((g) => g.id === e.groupId)?.name ?? '',
      course ? `${course.code} – ${course.name}` : '',
      getRoomName(dataset.rooms, e.roomId),
      e.sessionType,
    ]
  })
}

export function exportGoogleSitesCsv(entries, dataset, filename = 'grille-enseignant.csv') {
  const rows = [
    ['Enseignant', 'Jour', 'Créneau', 'Horaire', 'Groupe', 'Matière', 'Salle', 'Type'],
    ...scheduleRows(entries, dataset),
  ]
  downloadBlob(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8;' }), filename)
}

export function exportToExcel(headers, rows, filename = 'supnum-chrono.xlsx', sheetName = 'Données') {
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
  sheet['!cols'] = headers.map((h) => ({ wch: Math.max(14, h.length + 4) }))
  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, sheetName)
  XLSX.writeFile(book, filename)
}

export function exportToPDF(title, headers, rows, filename = 'supnum-chrono.pdf', orientation = 'landscape') {
  const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' })
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(14)
  doc.setTextColor(23, 33, 59)
  doc.text(title, 40, 42)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.setTextColor(124, 135, 153)
  doc.text(`SupNum Chrono · Gestion Académique · Édité le ${new Date().toLocaleDateString('fr-FR')}`, 40, 58)
  autoTable(doc, {
    head: [headers],
    body: rows.length ? rows : [['Aucune donnée']],
    startY: 72,
    styles: { fontSize: 8, cellPadding: 5, textColor: [37, 48, 71], lineColor: [229, 234, 241] },
    headStyles: { fillColor: [81, 55, 201], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 249, 252] },
    margin: { left: 40, right: 40 },
  })
  doc.save(filename)
}

export function exportWeeklyGrid(entries, dataset, title, filename) {
  const headers = ['Créneau', ...DAYS.map((d) => d.label)]
  const periods = resolvePeriods(dataset)
  const rows = periods.map((p) => [
    `${p.code}\n${p.label}`,
    ...DAYS.map((d) => {
      const cell = entries.filter((e) => Number(e.day) === d.id && Number(e.period) === Number(p.id))
      if (!cell.length) return 'Libre'
      return cell.map((e) => {
        const course = dataset.courses.find((c) => c.id === e.courseId)
        const group = dataset.groups.find((g) => g.id === e.groupId)
        return `${group?.name ?? ''} | ${course ? `${course.code} – ${course.name}` : ''} | ${getRoomName(dataset.rooms, e.roomId)}`
      }).join('\n')
    }),
  ])
  exportToPDF(title, headers, rows, filename)
}

export function exportExcelSchedule(entries, dataset, filename = 'emploi-du-temps.xlsx') {
  exportToExcel(
    ['Enseignant', 'Jour', 'Créneau', 'Horaire', 'Groupe', 'Matière', 'Salle', 'Type'],
    scheduleRows(entries, dataset),
    filename,
    'Emploi du temps',
  )
}

export function exportToICS(events, filename = 'supnum-chrono.ics') {
  const escape = (v) => String(v ?? '').replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')
  const toIcsDate = (date, time = '08:30') => `${String(date).replace(/-/g, '')}T${String(time).replace(':', '')}00`
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SupNum//SupNum Chrono//FR']
  events.forEach((ev) => {
    lines.push('BEGIN:VEVENT')
    lines.push(`UID:${ev.id}@supnum.mr`)
    lines.push(`SUMMARY:${escape(ev.title)}`)
    if (ev.description) lines.push(`DESCRIPTION:${escape(ev.description)}`)
    if (ev.location) lines.push(`LOCATION:${escape(ev.location)}`)
    lines.push(`DTSTART:${toIcsDate(ev.date, ev.startTime)}`)
    lines.push(`DTEND:${toIcsDate(ev.date, ev.endTime)}`)
    lines.push('END:VEVENT')
  })
  lines.push('END:VCALENDAR')
  downloadBlob(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8;' }), filename)
}
