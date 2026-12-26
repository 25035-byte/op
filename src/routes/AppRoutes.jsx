import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import NotFound from '../pages/NotFound'

const Dashboard = lazy(() => import('../pages/Dashboard'))
const Timetable = lazy(() => import('../pages/Timetable'))
const Courses = lazy(() => import('../pages/Courses'))
const Groupes = lazy(() => import('../pages/Groupes'))
const Enseignants = lazy(() => import('../pages/Enseignants'))
const Salles = lazy(() => import('../pages/Salles'))
const Examinations = lazy(() => import('../pages/Examinations'))
const Events = lazy(() => import('../pages/Events'))

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="emploi-etudiants" element={<Navigate to="/emploi-du-temps" replace />} />
        <Route path="emploi-du-temps" element={<Timetable />} />
        <Route path="matieres" element={<Courses />} />
        <Route path="groupes" element={<Groupes />} />
        <Route path="enseignants" element={<Enseignants />} />
        <Route path="salles" element={<Salles />} />
        <Route path="examens" element={<Examinations />} />
        <Route path="evenements" element={<Events />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
