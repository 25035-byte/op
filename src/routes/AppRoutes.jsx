import React, { Suspense, lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'

const Dashboard = lazy(() => import('../pages/Dashboard'))
const StudentTimetable = lazy(() => import('../pages/StudentTimetable'))
const Courses = lazy(() => import('../pages/Courses'))
const Groupes = lazy(() => import('../pages/Groupes'))
const Enseignants = lazy(() => import('../pages/Enseignants'))
const Salles = lazy(() => import('../pages/Salles'))
const Plages = lazy(() => import('../pages/Plages'))
const Examinations = lazy(() => import('../pages/Examinations'))
const Events = lazy(() => import('../pages/Events'))
const NotFound = lazy(() => import('../pages/NotFound'))

function PageFallback() {
  return (
    <div className="space-y-4 p-4 sm:p-5" role="status" aria-label="Chargement de la page">
      <div className="h-16 animate-pulse rounded-xl bg-surface" />
      <div className="h-64 animate-pulse rounded-xl bg-surface" />
    </div>
  )
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="emploi-etudiants" element={<Navigate to="/emploi-du-temps" replace />} />
          <Route path="emploi-du-temps" element={<StudentTimetable />} />
          <Route path="matieres" element={<Courses />} />
          <Route path="groupes" element={<Groupes />} />
          <Route path="enseignants" element={<Enseignants />} />
          <Route path="salles" element={<Salles />} />
          <Route path="plages" element={<Plages />} />
          <Route path="examens" element={<Examinations />} />
          <Route path="evenements" element={<Events />} />
          <Route path="404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
