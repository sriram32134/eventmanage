import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { NotificationContext } from '../../context/NotificationContext';
import NotificationDrawer from './NotificationDrawer';
import API from '../../api/axiosInstance';
import { 
  Bell, 
  Bookmark, 
  LogOut, 
  User as UserIcon, 
  Megaphone, 
  Users, 
  FileText, 
  Home, 
  Info,
  ChevronDown,
  Key,
  Shield
} from 'lucide-react';

const Navbar = () => {
  const { user, logout, setShowPasswordChangeModal } = useContext(AuthContext);
  const { unreadCount } = useContext(NotificationContext);
  
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [collegeInfo, setCollegeInfo] = useState({ college_name: 'MVGR College of Engineering', logo_url: '' });

  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        const res = await API.get('/college');
        if (res.data.college) {
          setCollegeInfo(res.data.college);
        }
      } catch (err) {
        console.error('Error loading college info for navbar:', err);
      }
    };
    fetchCollege();
  }, []);

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login/student');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg navbar-college sticky-top">
      <div className="container-fluid px-lg-4">
        {/* Brand Logo & Name */}
        <Link className="navbar-brand d-flex align-items-center gap-2 me-lg-3" to={user?.role === 'ADMIN' ? '/admin/dashboard' : '/'}>
          <img 
            src={collegeInfo.logo_url || 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=120&q=80'} 
            alt="College Logo" 
            className="college-logo-img" 
          />
          <div style={{ lineHeight: '1.1' }}>
            <span className="brand-text-title d-block">
              {collegeInfo.college_name || 'MVGR College'}
            </span>
            <span className="brand-text-sub d-block">
              Events & Student Connect
            </span>
          </div>
        </Link>

        {/* Mobile Navbar Toggler */}
        <button 
          className="navbar-toggler border-0 p-1" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarContent"
        >
          <span className="navbar-toggler-icon" style={{ width: '1.2em', height: '1.2em' }}></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          {/* Main Navigation Links */}
          <ul className="navbar-nav me-auto mb-2 mb-lg-0 align-items-lg-center gap-1">
            {user?.role === 'ADMIN' ? (
              <>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/dashboard') ? 'active' : ''}`} to="/admin/dashboard">
                    Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/posts') ? 'active' : ''}`} to="/admin/posts">
                    Manage Posts
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/announcements') ? 'active' : ''}`} to="/admin/announcements">
                    Announcements
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/student-posts') ? 'active' : ''}`} to="/admin/student-posts">
                    Student Posts
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/students') ? 'active' : ''}`} to="/admin/students">
                    Students
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/admin/college-info') ? 'active' : ''}`} to="/admin/college-info">
                    College Info
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/') ? 'active' : ''}`} to="/">
                    Home
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/category/EVENT') ? 'active' : ''}`} to="/category/EVENT">
                    Events
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/category/HACKATHON') ? 'active' : ''}`} to="/category/HACKATHON">
                    Hackathons
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/category/SESSION') ? 'active' : ''}`} to="/category/SESSION">
                    Sessions
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/category/SPORTS') ? 'active' : ''}`} to="/category/SPORTS">
                    Sports
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/connect') ? 'active' : ''}`} to="/connect">
                    Connect
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/announcements') ? 'active' : ''}`} to="/announcements">
                    Announcements
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className={`nav-link nav-link-compact ${isActive('/about') ? 'active' : ''}`} to="/about">
                    About
                  </Link>
                </li>
              </>
            )}
          </ul>

          {/* Right Action Icons & Profile Side Menu */}
          <div className="d-flex align-items-center gap-2">
            {/* Student Notifications Bell */}
            {user?.role === 'STUDENT' && (
              <div className="position-relative">
                <button 
                  onClick={() => setShowNotifDrawer(!showNotifDrawer)} 
                  className="btn btn-light rounded-circle p-1 px-2 position-relative border"
                  title="Notifications"
                  style={{ width: '34px', height: '34px' }}
                >
                  <Bell size={16} className="text-secondary" />
                  {unreadCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                      {unreadCount}
                    </span>
                  )}
                </button>
                <NotificationDrawer 
                  isOpen={showNotifDrawer} 
                  onClose={() => setShowNotifDrawer(false)} 
                />
              </div>
            )}

            {/* Profile Dropdown Trigger (Side Menu for Saved, My Posts, Logout) */}
            <div className="position-relative" ref={menuRef}>
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="btn btn-light border rounded-pill py-1 px-2 d-flex align-items-center gap-2"
                style={{ backgroundColor: '#ffffff' }}
              >
                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center" style={{ width: '28px', height: '28px', fontSize: '0.78rem' }}>
                  <UserIcon size={15} />
                </div>
                <span className="fw-semibold text-dark small me-1">
                  {user?.name?.split(' ')[0] || user?.student_id || 'Account'}
                </span>
                <ChevronDown size={14} className="text-muted" />
              </button>

              {/* Profile Side Dropdown Menu */}
              {showProfileMenu && (
                <div className="position-absolute end-0 top-100 bg-white profile-dropdown-menu z-3">
                  <div className="px-3 py-2 border-bottom">
                    <span className="fw-bold text-dark d-block small line-clamp-1">{user?.name}</span>
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                      {user?.role === 'ADMIN' ? 'Administrator' : `ID: ${user?.student_id || ''}`}
                    </span>
                  </div>

                  {user?.role === 'STUDENT' && (
                    <>
                      <Link 
                        to="/saved" 
                        className="profile-dropdown-item"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <Bookmark size={15} className="text-warning" />
                        <span>Saved Posts</span>
                      </Link>

                      <Link 
                        to="/my-posts" 
                        className="profile-dropdown-item"
                        onClick={() => setShowProfileMenu(false)}
                      >
                        <FileText size={15} className="text-primary" />
                        <span>My Posts</span>
                      </Link>

                      <button 
                        onClick={() => { setShowProfileMenu(false); setShowPasswordChangeModal(true); }}
                        className="profile-dropdown-item border-0 bg-transparent w-100 text-start"
                      >
                        <Key size={15} className="text-secondary" />
                        <span>Change Password</span>
                      </button>

                      <div className="dropdown-divider my-1"></div>
                    </>
                  )}

                  <button 
                    onClick={handleLogout}
                    className="profile-dropdown-item danger border-0 bg-transparent w-100 text-start"
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
