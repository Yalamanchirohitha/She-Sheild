import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';
import { ProtectedRoute } from './components/layout/ProtectedRoute.jsx';

import Landing from './pages/public/Landing.jsx';
import Login from './pages/public/Login.jsx';
import Register from './pages/public/Register.jsx';
import ForgotPassword from './pages/public/ForgotPassword.jsx';
import ResetPassword from './pages/public/ResetPassword.jsx';
import { NotFound, AccessDenied } from './pages/public/ErrorPages.jsx';

import StudentDashboard from './pages/student/Dashboard.jsx';
import SubmitComplaint from './pages/student/SubmitComplaint.jsx';
import StudentComplaints from './pages/student/Complaints.jsx';
import StudentComplaintView from './pages/student/ComplaintView.jsx';
import StudentSosHistory from './pages/student/SosHistory.jsx';
import ContactsDirectory from './pages/student/Contacts.jsx';
import ResourcesDirectory from './pages/student/Resources.jsx';
import Profile from './pages/student/Profile.jsx';

import StaffDashboard from './pages/staff/Dashboard.jsx';
import StaffComplaints from './pages/staff/Complaints.jsx';
import StaffComplaintView from './pages/staff/ComplaintView.jsx';
import StaffSosAlerts from './pages/staff/SosAlerts.jsx';
import UsersManagement from './pages/staff/Users.jsx';
import ManageContacts from './pages/staff/Contacts.jsx';
import ManageResources from './pages/staff/Resources.jsx';

const ALL_ROLES = ['student', 'admin', 'security', 'counselor'];
const STAFF_ROLES = ['admin', 'security', 'counselor'];

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <SocketProvider>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/access-denied" element={<AccessDenied />} />

              {/* Shared authenticated */}
              <Route
                path="/student/contacts"
                element={<ProtectedRoute roles={ALL_ROLES}><ContactsDirectory /></ProtectedRoute>}
              />
              <Route
                path="/student/resources"
                element={<ProtectedRoute roles={ALL_ROLES}><ResourcesDirectory /></ProtectedRoute>}
              />
              <Route
                path="/student/profile"
                element={<ProtectedRoute roles={ALL_ROLES}><Profile /></ProtectedRoute>}
              />

              {/* Student */}
              <Route
                path="/student/dashboard"
                element={<ProtectedRoute roles={['student']}><StudentDashboard /></ProtectedRoute>}
              />
              <Route
                path="/student/submit-complaint"
                element={<ProtectedRoute roles={['student']}><SubmitComplaint /></ProtectedRoute>}
              />
              <Route
                path="/student/complaints"
                element={<ProtectedRoute roles={['student']}><StudentComplaints /></ProtectedRoute>}
              />
              <Route
                path="/student/complaints/:id"
                element={<ProtectedRoute roles={['student']}><StudentComplaintView /></ProtectedRoute>}
              />
              <Route
                path="/student/sos"
                element={<ProtectedRoute roles={['student']}><StudentSosHistory /></ProtectedRoute>}
              />

              {/* Staff (Admin / Security / Counselor) */}
              <Route
                path="/staff/dashboard"
                element={<ProtectedRoute roles={STAFF_ROLES}><StaffDashboard /></ProtectedRoute>}
              />
              <Route
                path="/staff/complaints"
                element={<ProtectedRoute roles={STAFF_ROLES}><StaffComplaints /></ProtectedRoute>}
              />
              <Route
                path="/staff/complaints/:id"
                element={<ProtectedRoute roles={STAFF_ROLES}><StaffComplaintView /></ProtectedRoute>}
              />
              <Route
                path="/staff/sos"
                element={<ProtectedRoute roles={STAFF_ROLES}><StaffSosAlerts /></ProtectedRoute>}
              />

              {/* Admin only */}
              <Route
                path="/staff/users"
                element={<ProtectedRoute roles={['admin']}><UsersManagement /></ProtectedRoute>}
              />
              <Route
                path="/staff/contacts"
                element={<ProtectedRoute roles={['admin']}><ManageContacts /></ProtectedRoute>}
              />
              <Route
                path="/staff/resources"
                element={<ProtectedRoute roles={['admin']}><ManageResources /></ProtectedRoute>}
              />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </SocketProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
