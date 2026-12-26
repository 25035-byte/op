import { ACADEMIC_YEAR, currentWeekInfo, PERIODS } from '../constants/academic'

const periods = PERIODS.map((p) => ({ ...p, order: p.id + 1 }))

export const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

const specialties = [
  { id: uid(1), code: 'DSI', name: 'Développement des Systèmes d’Information' },
  { id: uid(2), code: 'IDS', name: 'Ingénierie des Données & Statistiques' },
  { id: uid(3), code: 'DWM', name: 'Développement Web & Mobile' },
  { id: uid(4), code: 'RSS', name: 'Réseaux & Sécurité des Systèmes' },
  { id: uid(5), code: 'ISCA', name: 'Informatique & Systèmes de Communication' },
  { id: uid(6), code: 'IoT', name: 'Internet des Objets' },
]

const levels = [
  { id: uid(11), code: 'L1', name: 'Licence 1', order: 1 },
  { id: uid(12), code: 'L2', name: 'Licence 2', order: 2 },
  { id: uid(13), code: 'L3', name: 'Licence 3', order: 3 },
  { id: uid(14), code: 'M1', name: 'Master 1', order: 4 },
  { id: uid(15), code: 'M2', name: 'Master 2', order: 5 },
]

const groups = [
  { id: uid(21), code: 'L1-DSI-TDG6', name: 'L1-DSI - TD G6', levelCode: 'L1', specialtyCode: 'DSI', semester: 'S1', size: 28 },
  { id: uid(22), code: 'L1-DSI-CMG2', name: 'L1-DSI - CM G2', levelCode: 'L1', specialtyCode: 'DSI', semester: 'S1', size: 62 },
  { id: uid(23), code: 'L1-DSI-CMG3', name: 'L1-DSI - CM G3', levelCode: 'L1', specialtyCode: 'DSI', semester: 'S1', size: 58 },
  { id: uid(24), code: 'L1-IDS-G1', name: 'L1-IDS - G1', levelCode: 'L1', specialtyCode: 'IDS', semester: 'S1', size: 32 },
  { id: uid(25), code: 'L2-DSI-G1', name: 'L2-DSI - G1', levelCode: 'L2', specialtyCode: 'DSI', semester: 'S3', size: 40 },
  { id: uid(26), code: 'L2-DWM-G1', name: 'L2-DWM - G1', levelCode: 'L2', specialtyCode: 'DWM', semester: 'S3', size: 35 },
  { id: uid(27), code: 'L3-DSI-G1', name: 'L3-DSI - G1', levelCode: 'L3', specialtyCode: 'DSI', semester: 'S5', size: 30 },
  { id: uid(28), code: 'L3-RSS-G1', name: 'L3-RSS - G1', levelCode: 'L3', specialtyCode: 'RSS', semester: 'S5', size: 26 },
  { id: uid(29), code: 'L3-ISCA-G1', name: 'L3-ISCA - G1', levelCode: 'L3', specialtyCode: 'ISCA', semester: 'S5', size: 24 },
  { id: uid(30), code: 'M1-IoT-G1', name: 'M1-IoT - G1', levelCode: 'M1', specialtyCode: 'IoT', semester: 'S7', size: 20 },
  { id: uid(31), code: 'M2-DSI-G1', name: 'M2-DSI - G1', levelCode: 'M2', specialtyCode: 'DSI', semester: 'S9', size: 18 },
]

const teachers = [
  { id: uid(101), firstName: 'Mohamed', lastName: 'Habeb', email: 'm.habeb@supnum.mr', phone: '+222 45 12 34 56', specialtyCode: 'DSI', maxHours: 20, active: true },
  { id: uid(102), firstName: 'Ahmed', lastName: 'Mohamed', email: 'a.mohamed@supnum.mr', phone: '+222 45 22 10 11', specialtyCode: 'IDS', maxHours: 20, active: true },
  { id: uid(103), firstName: 'Fatimetou', lastName: 'Mint Ahmed', email: 'f.mint@supnum.mr', phone: '+222 45 33 44 55', specialtyCode: 'DWM', maxHours: 18, active: true },
  { id: uid(104), firstName: 'Cheikh', lastName: 'Sidi El Mokhtar', email: 'c.sidi@supnum.mr', phone: '+222 45 44 55 66', specialtyCode: 'RSS', maxHours: 20, active: true },
  { id: uid(105), firstName: 'Mariem', lastName: 'Mint Mohamed', email: 'm.mariem@supnum.mr', phone: '+222 45 55 66 77', specialtyCode: 'ISCA', maxHours: 16, active: true },
  { id: uid(106), firstName: 'Abdallahi', lastName: 'Ould Mohamed', email: 'a.ould@supnum.mr', phone: '+222 45 66 77 88', specialtyCode: 'IoT', maxHours: 18, active: true },
  { id: uid(107), firstName: 'Khadijetou', lastName: 'Mint Ahmed', email: 'k.mint@supnum.mr', phone: '+222 45 77 88 99', specialtyCode: 'DSI', maxHours: 20, active: true },
  { id: uid(108), firstName: 'Sidi', lastName: 'Ould Cheikh', email: 's.ould@supnum.mr', phone: '+222 45 88 99 00', specialtyCode: 'IDS', maxHours: 16, active: true },
  { id: uid(109), firstName: 'Aissatou', lastName: 'Mint Sidi', email: 'a.sidi@supnum.mr', phone: '+222 46 11 22 33', specialtyCode: 'DWM', maxHours: 18, active: true },
  { id: uid(110), firstName: 'Mohamed', lastName: 'Ould Ahmed', email: 'm.ould@supnum.mr', phone: '+222 46 22 33 44', specialtyCode: 'RSS', maxHours: 16, active: true },
  { id: uid(111), firstName: 'Noura', lastName: 'Mint El Hacen', email: 'n.mint@supnum.mr', phone: '+222 46 33 44 55', specialtyCode: 'ISCA', maxHours: 14, active: true },
  { id: uid(112), firstName: 'Yacoub', lastName: 'Ould Boyda', email: 'y.ould@supnum.mr', phone: '+222 46 44 55 66', specialtyCode: 'IoT', maxHours: 14, active: true },
]

const courses = [
  { id: uid(201), code: 'MAI110', name: 'Algèbre I', credits: 4, levelCode: 'L1', specialtyCode: 'DSI', teacherId: uid(101), sessionType: 'Cours' },
  { id: uid(202), code: 'INF101', name: 'Algorithmique', credits: 4, levelCode: 'L1', specialtyCode: 'DSI', teacherId: uid(102), sessionType: 'Cours' },
  { id: uid(203), code: 'INF102', name: 'Programmation Python', credits: 4, levelCode: 'L1', specialtyCode: 'DSI', teacherId: uid(103), sessionType: 'TP' },
  { id: uid(204), code: 'MAT101', name: 'Algèbre Linéaire', credits: 4, levelCode: 'L1', specialtyCode: 'IDS', teacherId: uid(102), sessionType: 'Cours' },
  { id: uid(205), code: 'PHY101', name: 'Physique Générale', credits: 3, levelCode: 'L1', specialtyCode: 'ISCA', teacherId: uid(105), sessionType: 'Cours' },
  { id: uid(206), code: 'ANG101', name: 'Anglais Technique', credits: 2, levelCode: 'L1', specialtyCode: 'DSI', teacherId: uid(109), sessionType: 'TD' },
  { id: uid(207), code: 'CHM101', name: 'Chimie Générale', credits: 2, levelCode: 'L1', specialtyCode: 'IoT', teacherId: uid(111), sessionType: 'Cours' },
  { id: uid(208), code: 'INF202', name: 'Bases de Données', credits: 4, levelCode: 'L2', specialtyCode: 'DSI', teacherId: uid(107), sessionType: 'TP' },
  { id: uid(209), code: 'WEB201', name: 'Développement Web', credits: 4, levelCode: 'L2', specialtyCode: 'DWM', teacherId: uid(103), sessionType: 'TP' },
  { id: uid(210), code: 'ECO201', name: 'Microéconomie', credits: 3, levelCode: 'L2', specialtyCode: 'IDS', teacherId: uid(108), sessionType: 'Cours' },
  { id: uid(211), code: 'MAT301', name: 'Analyse Numérique', credits: 4, levelCode: 'L3', specialtyCode: 'IDS', teacherId: uid(108), sessionType: 'Cours' },
  { id: uid(212), code: 'DRT301', name: 'Droit du Numérique', credits: 2, levelCode: 'L3', specialtyCode: 'DSI', teacherId: uid(107), sessionType: 'TD' },
  { id: uid(213), code: 'SEC301', name: 'Sécurité des Réseaux', credits: 4, levelCode: 'L3', specialtyCode: 'RSS', teacherId: uid(104), sessionType: 'TP' },
  { id: uid(214), code: 'COM301', name: 'Systèmes de Communication', credits: 4, levelCode: 'L3', specialtyCode: 'ISCA', teacherId: uid(105), sessionType: 'Cours' },
  { id: uid(215), code: 'MDS501', name: 'Machine Learning', credits: 5, levelCode: 'M1', specialtyCode: 'IoT', teacherId: uid(106), sessionType: 'Cours' },
  { id: uid(216), code: 'MDS502', name: 'Deep Learning & TP', credits: 5, levelCode: 'M2', specialtyCode: 'DSI', teacherId: uid(106), sessionType: 'TP' },
  { id: uid(217), code: 'IOT401', name: 'Systèmes Embarqués', credits: 4, levelCode: 'M1', specialtyCode: 'IoT', teacherId: uid(112), sessionType: 'TP' },
  { id: uid(218), code: 'ANG201', name: 'Anglais Académique', credits: 2, levelCode: 'L2', specialtyCode: 'DWM', teacherId: uid(110), sessionType: 'TD' },
]

const rooms = [
  { id: uid(301), code: 'Salle 101', name: 'Salle 101', kind: 'Salle', capacity: 38, building: 'Bâtiment A', equipment: ['Tableau', 'Vidéoprojecteur'] },
  { id: uid(302), code: 'Salle 102', name: 'Salle 102', kind: 'Salle', capacity: 38, building: 'Bâtiment A', equipment: ['Tableau', 'Vidéoprojecteur'] },
  { id: uid(303), code: 'Salle 201', name: 'Salle 201', kind: 'Salle', capacity: 42, building: 'Bâtiment B', equipment: ['Tableau', 'Vidéoprojecteur'] },
  { id: uid(304), code: 'Salle 202', name: 'Salle 202', kind: 'Salle', capacity: 42, building: 'Bâtiment B', equipment: ['Tableau', 'Vidéoprojecteur'] },
  { id: uid(305), code: 'Salle 203', name: 'Salle 203', kind: 'Salle', capacity: 30, building: 'Bâtiment B', equipment: ['Tableau'] },
  { id: uid(306), code: 'Amphi A', name: 'Amphi A', kind: 'Amphi', capacity: 120, building: 'Bâtiment A', equipment: ['Vidéoprojecteur', 'Sonorisation'] },
  { id: uid(307), code: 'Amphi B', name: 'Amphi B', kind: 'Amphi', capacity: 100, building: 'Bâtiment A', equipment: ['Vidéoprojecteur', 'Sonorisation'] },
  { id: uid(308), code: 'Labo Informatique 1', name: 'Labo Informatique 1', kind: 'Laboratoire', capacity: 30, building: 'Bâtiment C', equipment: ['30 postes', 'Réseau local', 'Linux/Windows'] },
  { id: uid(309), code: 'Labo Informatique 2', name: 'Labo Informatique 2', kind: 'Laboratoire', capacity: 28, building: 'Bâtiment C', equipment: ['28 postes', 'Réseau local'] },
  { id: uid(310), code: 'Labo Sciences', name: 'Labo Sciences', kind: 'Laboratoire', capacity: 24, building: 'Bâtiment C', equipment: ['Paillasses', 'Instruments de mesure'] },
]

const students = [
  ['24001', 'Mamadou', 'Ould Ahmed', 'L1', 'DSI', 'L1-DSI-TDG6'],
  ['24002', 'Aminetou', 'Mint Mohamed', 'L1', 'DSI', 'L1-DSI-TDG6'],
  ['24003', 'Ibrahima', 'Sarr', 'L1', 'DSI', 'L1-DSI-CMG2'],
  ['24004', 'Fatou', 'Diallo', 'L1', 'DSI', 'L1-DSI-CMG3'],
  ['24005', 'Sidi', 'Ould Mohamed', 'L1', 'IDS', 'L1-IDS-G1'],
  ['24006', 'Mariama', 'Ba', 'L2', 'DSI', 'L2-DSI-G1'],
  ['24007', 'Abdoulaye', 'Ndiaye', 'L2', 'DWM', 'L2-DWM-G1'],
  ['24008', 'Hawa', 'Mint Sidi', 'L3', 'DSI', 'L3-DSI-G1'],
  ['24009', 'Cheikh', 'Fall', 'L3', 'RSS', 'L3-RSS-G1'],
  ['24010', 'Zeina', 'Mint Ahmed', 'L3', 'ISCA', 'L3-ISCA-G1'],
  ['24011', 'Youssef', 'Ould El Hacen', 'M1', 'IoT', 'M1-IoT-G1'],
  ['24012', 'Salma', 'Mint Brahim', 'M2', 'DSI', 'M2-DSI-G1'],
].map(([n, first, last, level, specialty, groupCode], i) => ({
  id: uid(401 + i),
  studentNumber: n,
  firstName: first,
  lastName: last,
  email: `${first.toLowerCase().replace(/\s/g, '.')}.${last.toLowerCase().replace(/\s/g, '.')}@etudiant.supnum.mr`,
  levelCode: level,
  specialtyCode: specialty,
  groupCode,
}))

const scheduleEntries = [
  { id: uid(501), teacherId: uid(101), courseId: uid(201), groupId: uid(21), roomId: uid(303), day: 0, period: 0, sessionType: 'TD' },
  { id: uid(502), teacherId: uid(101), courseId: uid(201), groupId: uid(22), roomId: uid(303), day: 2, period: 0, sessionType: 'Cours' },
  { id: uid(503), teacherId: uid(101), courseId: uid(201), groupId: uid(23), roomId: uid(304), day: 1, period: 3, sessionType: 'Cours' },
  { id: uid(504), teacherId: uid(102), courseId: uid(202), groupId: uid(22), roomId: uid(306), day: 0, period: 1, sessionType: 'Cours' },
  { id: uid(505), teacherId: uid(102), courseId: uid(204), groupId: uid(24), roomId: uid(301), day: 1, period: 0, sessionType: 'Cours' },
  { id: uid(506), teacherId: uid(103), courseId: uid(203), groupId: uid(21), roomId: uid(308), day: 0, period: 2, sessionType: 'TP' },
  { id: uid(507), teacherId: uid(103), courseId: uid(209), groupId: uid(26), roomId: uid(309), day: 3, period: 1, sessionType: 'TP' },
  { id: uid(508), teacherId: uid(104), courseId: uid(213), groupId: uid(28), roomId: uid(309), day: 2, period: 2, sessionType: 'TP' },
  { id: uid(509), teacherId: uid(105), courseId: uid(205), groupId: uid(29), roomId: uid(307), day: 0, period: 0, sessionType: 'Cours' },
  { id: uid(510), teacherId: uid(105), courseId: uid(214), groupId: uid(29), roomId: uid(305), day: 4, period: 2, sessionType: 'Cours' },
  { id: uid(511), teacherId: uid(106), courseId: uid(215), groupId: uid(30), roomId: uid(306), day: 1, period: 1, sessionType: 'Cours' },
  { id: uid(512), teacherId: uid(106), courseId: uid(216), groupId: uid(31), roomId: uid(308), day: 4, period: 0, sessionType: 'TP' },
  { id: uid(513), teacherId: uid(107), courseId: uid(208), groupId: uid(25), roomId: uid(308), day: 2, period: 1, sessionType: 'TP' },
  { id: uid(514), teacherId: uid(107), courseId: uid(212), groupId: uid(27), roomId: uid(302), day: 3, period: 0, sessionType: 'TD' },
  { id: uid(515), teacherId: uid(108), courseId: uid(211), groupId: uid(27), roomId: uid(307), day: 3, period: 2, sessionType: 'Cours' },
  { id: uid(516), teacherId: uid(108), courseId: uid(210), groupId: uid(25), roomId: uid(306), day: 4, period: 1, sessionType: 'Cours' },
  { id: uid(517), teacherId: uid(109), courseId: uid(206), groupId: uid(23), roomId: uid(301), day: 1, period: 2, sessionType: 'TD' },
  { id: uid(518), teacherId: uid(109), courseId: uid(206), groupId: uid(21), roomId: uid(302), day: 4, period: 3, sessionType: 'TD' },
  { id: uid(519), teacherId: uid(110), courseId: uid(218), groupId: uid(26), roomId: uid(305), day: 0, period: 3, sessionType: 'TD' },
  { id: uid(520), teacherId: uid(111), courseId: uid(207), groupId: uid(24), roomId: uid(310), day: 3, period: 3, sessionType: 'Cours' },
  { id: uid(521), teacherId: uid(112), courseId: uid(217), groupId: uid(30), roomId: uid(310), day: 5, period: 0, sessionType: 'TP' },
  { id: uid(522), teacherId: uid(101), courseId: uid(201), groupId: uid(21), roomId: uid(303), day: 3, period: 4, sessionType: 'TD' },
  { id: uid(523), teacherId: uid(102), courseId: uid(202), groupId: uid(23), roomId: uid(301), day: 5, period: 1, sessionType: 'TD' },
]

const dateOffset = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const examinations = [
  { id: uid(601), title: 'Partiel Algèbre I', courseId: uid(201), levelCode: 'L1', specialtyCode: 'DSI', groupId: uid(22), teacherId: uid(101), supervisorId: uid(107), roomId: uid(303), examDate: dateOffset(3), period: 0, duration: 90, type: 'Partiel' },
  { id: uid(602), title: 'Partiel Algorithmique', courseId: uid(202), levelCode: 'L1', specialtyCode: 'DSI', groupId: uid(23), teacherId: uid(102), supervisorId: uid(109), roomId: uid(304), examDate: dateOffset(3), period: 0, duration: 90, type: 'Partiel' },
  { id: uid(603), title: 'Final Bases de Données', courseId: uid(208), levelCode: 'L2', specialtyCode: 'DSI', groupId: uid(25), teacherId: uid(107), supervisorId: uid(102), roomId: uid(308), examDate: dateOffset(6), period: 2, duration: 120, type: 'Final' },
  { id: uid(604), title: 'Partiel Sécurité des Réseaux', courseId: uid(213), levelCode: 'L3', specialtyCode: 'RSS', groupId: uid(28), teacherId: uid(104), supervisorId: uid(110), roomId: uid(309), examDate: dateOffset(8), period: 1, duration: 120, type: 'Partiel' },
  { id: uid(605), title: 'Examen Machine Learning', courseId: uid(215), levelCode: 'M1', specialtyCode: 'IoT', groupId: uid(30), teacherId: uid(106), supervisorId: uid(112), roomId: uid(306), examDate: dateOffset(11), period: 0, duration: 180, type: 'Final' },
  { id: uid(606), title: 'Rattrapage Analyse Numérique', courseId: uid(211), levelCode: 'L3', specialtyCode: 'IDS', groupId: uid(27), teacherId: uid(108), supervisorId: uid(105), roomId: uid(307), examDate: dateOffset(14), period: 3, duration: 120, type: 'Rattrapage' },
]

const events = [
  { id: uid(701), title: 'Soutenance projets L3 DSI', description: 'Présentation des projets de fin de cycle devant le jury.', category: 'Soutenance', eventDate: dateOffset(5), startTime: '09:00', endTime: '12:30', location: 'Amphi A', roomId: uid(306), organizerId: uid(101), participants: ['Jury DSI', 'Promotion L3 DSI'] },
  { id: uid(702), title: 'Conférence Cybersécurité & IA', description: 'Intervention sur les enjeux de la sécurité des systèmes intelligents.', category: 'Conférence', eventDate: dateOffset(9), startTime: '14:00', endTime: '16:00', location: 'Amphi B', roomId: uid(307), organizerId: uid(104), participants: ['Étudiants L3 & Master', 'Intervenants invités'] },
  { id: uid(703), title: 'Séminaire Data Science', description: 'Atelier pratique sur les pipelines de données et MLOps.', category: 'Séminaire', eventDate: dateOffset(12), startTime: '10:00', endTime: '12:00', location: 'Labo Informatique 1', roomId: uid(308), organizerId: uid(106), participants: ['Promotion M1 IoT', 'Promotion L3 IDS'] },
  { id: uid(704), title: 'Journée portes ouvertes SupNum', description: 'Découverte des filières et ateliers de démonstration.', category: 'Activité académique', eventDate: dateOffset(18), startTime: '08:30', endTime: '17:00', location: 'Campus SupNum', roomId: '', organizerId: uid(101), participants: ['Équipe pédagogique', 'Visiteurs'] },
]

const defenses = [
  { id: uid(801), title: 'Soutenance projet IoT — Capteurs intelligents', studentId: uid(411), levelCode: 'M1', specialtyCode: 'IoT', defenseDate: dateOffset(7), startTime: '10:00', endTime: '11:00', roomId: uid(305), supervisorId: uid(106), jury: ['M. Ould Boyda', 'Mme Mint Mohamed'], grade: null },
  { id: uid(802), title: 'Soutenance projet Web — Plateforme de scolarité', studentId: uid(407), levelCode: 'L2', specialtyCode: 'DWM', defenseDate: dateOffset(7), startTime: '11:00', endTime: '12:00', roomId: uid(305), supervisorId: uid(103), jury: ['Mme Mint Sidi', 'M. Habeb'], grade: null },
  { id: uid(803), title: 'Soutenance mémoire — Détection d’intrusions réseau', studentId: uid(409), levelCode: 'L3', specialtyCode: 'RSS', defenseDate: dateOffset(10), startTime: '14:00', endTime: '15:00', roomId: uid(302), supervisorId: uid(104), jury: ['M. Ould Ahmed', 'Mme Mint Ahmed'], grade: null },
]

const activityLogs = [
  { id: uid(901), action: 'Création', entityType: 'Seance', entityLabel: 'MAI110 — Algèbre I · Lundi P1', actor: 'Scolarité SupNum', createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString() },
  { id: uid(902), action: 'Planification', entityType: 'Examen', entityLabel: 'Partiel Algèbre I · Salle 201', actor: 'Scolarité SupNum', createdAt: new Date(Date.now() - 3600 * 1000 * 7).toISOString() },
  { id: uid(903), action: 'Mise à jour', entityType: 'Enseignant', entityLabel: 'Mohamed Habeb — disponibilité', actor: 'Administrateur', createdAt: new Date(Date.now() - 3600 * 1000 * 20).toISOString() },
  { id: uid(904), action: 'Création', entityType: 'Événement', entityLabel: 'Soutenance projets L3 DSI', actor: 'Scolarité SupNum', createdAt: new Date(Date.now() - 3600 * 1000 * 28).toISOString() },
  { id: uid(905), action: 'Validation', entityType: 'Salle', entityLabel: 'Labo Informatique 1 — capacité vérifiée', actor: 'Administrateur', createdAt: new Date(Date.now() - 3600 * 1000 * 40).toISOString() },
]

export function createSeedData() {
  return {
    version: 1,
    academicYear: ACADEMIC_YEAR,
    week: currentWeekInfo(),
    specialties,
    levels,
    periods,
    groups,
    teachers,
    students,
    courses,
    rooms,
    laboratories: rooms.filter((r) => r.kind === 'Laboratoire').map((r) => ({ id: r.id, roomId: r.id, equipment: r.equipment, responsible: 'Équipe technique' })),
    scheduleEntries,
    examinations,
    events,
    defenses,
    activityLogs,
    users: [
      { id: uid(1001), email: 'admin@supnum.mr', password: 'supnum2026', fullName: 'Administrateur SupNum', role: 'administrateur', teacherId: null },
      { id: uid(1002), email: 'scolarite@supnum.mr', password: 'supnum2026', fullName: 'Scolarité SupNum', role: 'responsable_scolarite', teacherId: null },
      { id: uid(1003), email: 'm.habeb@supnum.mr', password: 'supnum2026', fullName: 'Mohamed Habeb', role: 'enseignant', teacherId: uid(101) },
      { id: uid(1004), email: 'a.mohamed@supnum.mr', password: 'supnum2026', fullName: 'Ahmed Mohamed', role: 'enseignant', teacherId: uid(102) },
    ],
  }
}
