import { z } from 'zod'

const required = (label) => z.string({ required_error: `${label} est requis.` }).min(1, `${label} est requis.`)

export const loginSchema = z.object({
  email: z.string().min(1, 'Email requis.').email('Adresse email invalide.'),
  password: z.string().min(4, 'Mot de passe trop court.'),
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
  email: z.string().email('Email invalide.').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  specialtyCode: required('La spécialité'),
  maxHours: z.coerce.number().int().min(1).max(40),
})

export const classroomSchema = z.object({
  code: required('Le code'),
  name: required('Le nom'),
  kind: z.enum(['Salle', 'Amphi', 'Laboratoire']),
  capacity: z.coerce.number().int().min(1).max(500),
  building: z.string().optional().or(z.literal('')),
  equipment: z.string().optional().or(z.literal('')),
})

export const courseSchema = z.object({
  code: required('Le code'),
  name: required('L’intitulé'),
  credits: z.coerce.number().int().min(1).max(10),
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
  duration: z.coerce.number().int().min(30).max(360),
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
})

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
})
