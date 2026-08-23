import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ForceChangePasswordModal from './components/common/ForceChangePasswordModal';

// Pages
import StudentLoginPage from './pages/StudentLoginPage';
import AdminLoginPage from './pages/AdminLoginPage';
import HomePage from './pages/HomePage';
import CategoryPostsPage from './pages/CategoryPostsPage';
import PostDetailPage from './pages/PostDetailPage';
import ConnectPage from './pages/ConnectPage';
import MyPostsPage from './pages/MyPostsPage';
import SavedPostsPage from './pages/SavedPostsPage';
import AnnouncementsPage from './pages/AnnouncementsPage';
import AboutPage from './pages/AboutPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminManagePostsPage from './pages/admin/AdminManagePostsPage';
import AdminAnnouncementsPage from './pages/admin/AdminAnnouncementsPage';
import AdminStudentPostsPage from './pages/admin/AdminStudentPostsPage';
import AdminManageStudentsPage from './pages/admin/AdminManageStudentsPage';
import AdminCollegeInfoPage from './pages/admin/AdminCollegeInfoPage';

// Styles & Bootstrap JS
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import './styles/custom.css';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login/student" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin/dashboard' : '/'} replace />;
  }

  return children;
};

function AppContent() {
  const { user } = useContext(AuthContext);

  return (
    <div className="d-flex flex-column min-vh-100">
      {user && <Navbar />}
      <ForceChangePasswordModal />

      <main className="flex-grow-1">
        <Routes>
          {/* Auth Routes */}
          <Route path="/login/student" element={user ? <Navigate to="/" replace /> : <StudentLoginPage />} />
          <Route path="/login/admin" element={user ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage />} />

          {/* Student Routes */}
          <Route path="/" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><HomePage /></ProtectedRoute>} />
          <Route path="/category/:categoryName" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><CategoryPostsPage /></ProtectedRoute>} />
          <Route path="/post/:id" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><PostDetailPage /></ProtectedRoute>} />
          <Route path="/connect" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><ConnectPage /></ProtectedRoute>} />
          <Route path="/my-posts" element={<ProtectedRoute allowedRoles={['STUDENT']}><MyPostsPage /></ProtectedRoute>} />
          <Route path="/saved" element={<ProtectedRoute allowedRoles={['STUDENT']}><SavedPostsPage /></ProtectedRoute>} />
          <Route path="/announcements" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><AnnouncementsPage /></ProtectedRoute>} />
          <Route path="/about" element={<ProtectedRoute allowedRoles={['STUDENT', 'ADMIN']}><AboutPage /></ProtectedRoute>} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboardPage /></ProtectedRoute>} />
          <Route path="/admin/posts" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminManagePostsPage /></ProtectedRoute>} />
          <Route path="/admin/announcements" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminAnnouncementsPage /></ProtectedRoute>} />
          <Route path="/admin/student-posts" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminStudentPostsPage /></ProtectedRoute>} />
          <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminManageStudentsPage /></ProtectedRoute>} />
          <Route path="/admin/college-info" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminCollegeInfoPage /></ProtectedRoute>} />

          {/* Fallback Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {user && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <AppContent />
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
