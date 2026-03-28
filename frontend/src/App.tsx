import { Routes, Route } from 'react-router-dom'
import { SignIn, SignUp } from '@clerk/clerk-react'

// Layouts and Pages
import RootLayout from './layouts/RootLayout'
import PublicLanding from './pages/PublicLanding'
import StudentPublicPortal from './pages/student/StudentPublicPortal'
import InvigilatorPublicPortal from './pages/invigilator/InvigilatorPublicPortal'
import DashboardRedirect from './components/DashboardRedirect'

import AdminDashboard from './pages/admin/AdminDashboard'
import ExamCreationModule from './pages/admin/ExamCreationModule'
import HallSetupModule from './pages/admin/HallSetupModule'
import StudentUploadModule from './pages/admin/StudentUploadModule'
import InvigilatorModule from './pages/admin/InvigilatorModule'
import SeatingChartVisualizer from './pages/admin/SeatingChartVisualizer'

import InvigilatorDashboard from './pages/invigilator/InvigilatorDashboard'

function App() {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Landing Page */}
        <Route index element={<PublicLanding />} />
        
        {/* Public Search Portals */}
        <Route path="student-search" element={<StudentPublicPortal />} />
        <Route path="invigilator-search" element={<InvigilatorPublicPortal />} />
        
        {/* Auth routes */}
        <Route path="/sign-in/*" element={<div className="min-h-screen flex items-center justify-center bg-slate-50 py-12"><SignIn routing="path" path="/sign-in" forceRedirectUrl="/dashboard-redirect" /></div>} />
        <Route path="/sign-up/*" element={<div className="min-h-screen flex items-center justify-center bg-slate-50 py-12"><SignUp routing="path" path="/sign-up" forceRedirectUrl="/dashboard-redirect" /></div>} />

        {/* Post-Login Routing */}
        <Route path="/dashboard-redirect" element={<DashboardRedirect />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />}>
          <Route path="exams" element={<ExamCreationModule />} />
          <Route path="halls" element={<HallSetupModule />} />
          <Route path="students" element={<StudentUploadModule />} />
          <Route path="invigilators" element={<InvigilatorModule />} />
          <Route path="seating/:examId" element={<SeatingChartVisualizer />} />
        </Route>

        {/* Invigilator Routes */}
        <Route path="/invigilator" element={<InvigilatorDashboard />} />
      </Route>
    </Routes>
  )
}

export default App
