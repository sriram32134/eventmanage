import React, { createContext, useState, useEffect } from 'react';
import API from '../api/axiosInstance';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (token) {
        try {
          const res = await API.get('/auth/me');
          setUser(res.data.user);
          if (res.data.user.role === 'STUDENT' && res.data.user.is_temporary_password) {
            setShowPasswordChangeModal(true);
          }
        } catch (err) {
          console.error('Session expired or invalid token', err);
          logout();
        }
      }
      setLoading(false);
    };
    fetchCurrentUser();
  }, [token]);

  const loginStudent = async (student_id, password) => {
    const res = await API.post('/auth/student/login', { student_id, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    if (userData.is_temporary_password) {
      setShowPasswordChangeModal(true);
    }
    return userData;
  };

  const loginAdmin = async (email, password) => {
    const res = await API.post('/auth/admin/login', { email, password });
    const { token: newToken, user: userData } = res.data;
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setShowPasswordChangeModal(false);
  };

  const changePassword = async (newPassword, currentPassword) => {
    const res = await API.post('/auth/change-password', {
      new_password: newPassword,
      current_password: currentPassword
    });
    setUser(prev => prev ? { ...prev, is_temporary_password: false } : null);
    setShowPasswordChangeModal(false);
    return res.data;
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      loginStudent,
      loginAdmin,
      logout,
      changePassword,
      showPasswordChangeModal,
      setShowPasswordChangeModal
    }}>
      {children}
    </AuthContext.Provider>
  );
};
