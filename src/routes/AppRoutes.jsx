import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import Dashboard from '../pages/Dashboard'
import StudentTimetable from '../pages/StudentTimetable'
import Courses from '../pages/Courses'
import Groupes from '../pages/Groupes'
import Enseignants from '../pages/Enseignants'
import Salles from '../pages/Salles'
import Plages from '../pages/Plages'
import Examinations from '../pages/Examinations'
import Events from '../pages/Events'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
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
  )
}
