
import { Routes, Route } from 'react-router-dom'
import Login from './components/Login/Login'
import Dashboard from './components/Dashboard/Dashboard'
import Jobs from './components/Jobs/Jobs'
import JobDetails from './components/Jobs/JobDetails'
import PendingJobs from './components/Jobs/PendingJobs'
import AssignJob from './components/Jobs/AssignJob'
import MyJobs from './components/Jobs/MyJobs'
import PendingJobsToFinish from './components/Jobs/PendingJobsToFinish'
import Clients from './components/Clients/Clients'
import Users from './components/Users/Users'
import Reports from './components/Reports/Reports'
import DownloadReports from './components/Reports/DownloadReports'
import PerformanceReports from './components/Reports/PerformanceReports'
import DashboardLayout from './components/Layout/DashboardLayout'
import ProtectedRoute from './components/Auth/ProtectedRoute'
import RoleBasedRoute from './components/Auth/RoleBasedRoute'

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        {/* Jobs routes - Admin and Super Admin only */}
        <Route path="/jobs" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <Jobs />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/jobs/:id" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <JobDetails />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/jobs/pending" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <PendingJobs />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/jobs/assign" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <AssignJob />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/my-jobs" element={
          <ProtectedRoute>
            <DashboardLayout>
              <MyJobs />
            </DashboardLayout>
          </ProtectedRoute>
        } />
        <Route path="/clients" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <Clients />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/reports" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <Reports />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/download-reports" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <DownloadReports />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/performance-reports" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <PerformanceReports />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/users" element={
          <ProtectedRoute>
            <RoleBasedRoute requiredAccess="Admin,Super Admin">
              <DashboardLayout>
                <Users />
              </DashboardLayout>
            </RoleBasedRoute>
          </ProtectedRoute>
        } />
        <Route path="/my-jobs/pending" element={
          <ProtectedRoute>
            <DashboardLayout>
              <PendingJobsToFinish />
            </DashboardLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  )
}

export default App 