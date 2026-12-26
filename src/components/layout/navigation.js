import { BookOpen, Building2, CalendarRange, FileCheck2, LayoutDashboard, Presentation, UserCheck, Users } from 'lucide-react'

export const NAV_SECTIONS = [
  { title: 'Pilotage', items: [
    { to: '/', label: 'Tableau de bord', short: 'Accueil', icon: LayoutDashboard, end: true, tab: true },
  ] },
  { title: 'Planification', items: [
    { to: '/emploi-du-temps', label: 'Emploi du temps', short: 'Planning', icon: CalendarRange, tab: true },
    { to: '/examens', label: 'Emploi des Examens', short: 'Examens', icon: FileCheck2, tab: true },
    { to: '/evenements', label: 'Événements & Soutenances', short: 'Événements', icon: Presentation, tab: true },
  ] },
  { title: 'Ressources', items: [
    { to: '/matieres', label: 'Matières', icon: BookOpen },
    { to: '/groupes', label: 'Groupes', icon: Users },
    { to: '/enseignants', label: 'Enseignants', icon: UserCheck },
    { to: '/salles', label: 'Salles & Labos', icon: Building2 },
  ] },
]

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items)
export const TAB_ITEMS = NAV_ITEMS.filter((item) => item.tab)
export const MORE_ITEMS = NAV_ITEMS.filter((item) => !item.tab)

export const isActivePath = (item, pathname) => (item.end ? pathname === item.to : pathname.startsWith(item.to))
export const titleOf = (pathname) => NAV_ITEMS.find((item) => isActivePath(item, pathname))?.label ?? 'Page introuvable'
