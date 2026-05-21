import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import VolunteerProfileSetup from './pages/VolunteerProfileSetup';
import VolunteerDashboard from './pages/VolunteerDashboard';
import NgoDashboard from './pages/NgoDashboard';
import CalendarView from './pages/CalendarView';
import CertificatesView from './pages/CertificatesView';
import MessagesView from './pages/MessagesView';
import OpportunitiesView from './pages/OpportunitiesView';
import SettingsView from './pages/SettingsView';

// Protected Route wrapper
const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid var(--color-border)', borderTopColor: 'var(--color-primary)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
};

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Volunteer Routes */}
          <Route path="/setup-profile" element={<ProtectedRoute roles={['volunteer']}><VolunteerProfileSetup /></ProtectedRoute>} />
          <Route path="/volunteer/dashboard" element={<ProtectedRoute roles={['volunteer']}><VolunteerDashboard /></ProtectedRoute>} />
          <Route path="/volunteer/calendar" element={<ProtectedRoute roles={['volunteer']}><CalendarView /></ProtectedRoute>} />
          <Route path="/volunteer/certificates" element={<ProtectedRoute roles={['volunteer']}><CertificatesView /></ProtectedRoute>} />
          <Route path="/volunteer/messages" element={<ProtectedRoute><MessagesView /></ProtectedRoute>} />
          <Route path="/volunteer/opportunities" element={<ProtectedRoute roles={['volunteer']}><OpportunitiesView /></ProtectedRoute>} />
          <Route path="/volunteer/settings" element={<ProtectedRoute roles={['volunteer']}><SettingsView /></ProtectedRoute>} />

          {/* NGO Routes */}
          <Route path="/ngo/dashboard" element={<ProtectedRoute roles={['ngo']}><NgoDashboard /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
