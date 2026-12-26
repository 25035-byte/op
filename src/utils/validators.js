import { z } from 'zod'

const required = (label) => {
  const feminine = /^La /.test(label) || label === 'L’heure de début' || label === 'L’heure de fin'
  const message = `${label} est ${feminine ? 'requise' : 'requis'}.`
  return z.string({ required_error: message }).min(1, message)
}

const integer = (label, min, max) => z.coerce
  .number({ invalid_type_error: `${label} doit être un nombre.` })
  .int(`${label} doit être un nombre entier.`)
  .min(min, `${label} doit être d’au moins ${min}.`)
  .max(max, `${label} ne peut pas dépasser ${max}.`)

const endAfterStart = { message: 'L’heure de fin doit être après l’heure de début.', path: ['endTime'] }

export const loginSchema = z.object({
  email: z.string().min(1, 'L’adresse email est requise.').email('Cette adresse email n’est pas valide.'),
  password: z.string().min(4, 'Le mot de passe doit contenir au moins 4 caractères.'),
})

export const scheduleEntrySchema = z.object({
  teacherId: required('L’enseignant'),
  courseId: required('La matière'),
  groupId: required('Le groupe'),
  roomId: required('La salle'),
  day: z.coerce.number().int().min(0).max(5),
  period: z.coerce.number().int().min(0).max(4),
  sessionType: z.enum(['Cours', 'TD', 'TP']),
  notes: z.string().optional().or(z.literal('')),
})

export const teacherSchema = z.object({
  firstName: required('Le prénom'),
  lastName: required('Le nom'),
  email: z.string().email('Cette adresse email n’est pas valide.').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  specialtyCode: required('La spécialité'),
  maxHours: integer('Le volume horaire', 1, 40),
})

export const classroomSchema = z.object({
  code: required('Le code'),
  name: required('Le nom'),
  kind: z.enum(['Salle', 'Amphi', 'Laboratoire']),
  capacity: integer('La capacité', 1, 500),
  building: z.string().optional().or(z.literal('')),
  equipment: z.string().optional().or(z.literal('')),
})

export const courseSchema = z.object({
  code: required('Le code'),
  name: required('L’intitulé'),
  credits: integer('Le nombre de crédits', 1, 10),
  levelCode: required('Le niveau'),
  specialtyCode: required('La filière'),
  teacherId: required('L’enseignant'),
  sessionType: z.enum(['Cours', 'TD', 'TP']),
})

export const examSchema = z.object({
  title: required('L’intitulé'),
  courseId: required('La matière'),
  levelCode: required('Le niveau'),
  specialtyCode: required('La filière'),
  groupId: required('Le groupe'),
  teacherId: required('L’enseignant'),
  supervisorId: z.string().optional().or(z.literal('')),
  roomId: required('La salle'),
  examDate: required('La date'),
  period: z.coerce.number().int().min(0).max(4),
  duration: integer('La durée', 30, 360),
  type: z.enum(['Partiel', 'Final', 'Rattrapage']),
})

export const eventSchema = z.object({
  title: required('Le titre'),
  description: z.string().optional().or(z.literal('')),
  category: required('La catégorie'),
  eventDate: required('La date'),
  startTime: required('L’heure de début'),
  endTime: required('L’heure de fin'),
  location: required('Le lieu'),
  roomId: z.string().optional().or(z.literal('')),
  organizerId: z.string().optional().or(z.literal('')),
  participants: z.string().optional().or(z.literal('')),
}).refine((v) => !v.startTime || !v.endTime || v.endTime > v.startTime, endAfterStart)

export const defenseSchema = z.object({
  title: required('Le titre'),
  studentId: z.string().optional().or(z.literal('')),
  levelCode: required('Le niveau'),
  specialtyCode: required('La filière'),
  defenseDate: required('La date'),
  startTime: required('L’heure de début'),
  endTime: required('L’heure de fin'),
  roomId: required('La salle'),
  supervisorId: required('L’encadrant'),
  jury: z.string().optional().or(z.literal('')),
}).refine((v) => !v.startTime || !v.endTime || v.endTime > v.startTime, endAfterStart)

export const groupSchema = z.object({
  code: required('Le code'),
  name: required('Le nom'),
  levelCode: required('Le niveau'),
  specialtyCode: required('La filière'),
  semester: z.string().optional().or(z.literal('')),
  size: integer('L’effectif', 1, 300),
})
