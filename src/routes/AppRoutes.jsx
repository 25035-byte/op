import React from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import MainLayout from '../components/layout/MainLayout'
import Dashboard from '../pages/Dashboard'
import StudentTimetable from '../pages/StudentTimetable'
import TeacherAvailability from '../pages/TeacherAvailability'
import ClassroomSchedule from '../pages/ClassroomSchedule'
import Examinations from '../pages/Examinations'
import Events from '../pages/Events'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="emploi-etudiants" element={<StudentTimetable />} />
        <Route path="grille-enseignants" element={<TeacherAvailability />} />
        <Route path="grille-salles" element={<ClassroomSchedule />} />
        <Route path="examens" element={<Examinations />} />
        <Route path="evenements" element={<Events />} />
        <Route path="404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Route>
    </Routes>
  )
}
