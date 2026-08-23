import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, GraduationCap, Shield, AlertCircle } from 'lucide-react';

const StudentLoginPage = () => {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginStudent } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!studentId || !password) {
      setError('Please enter your Student ID and Password');
      return;
    }

    try {
      setLoading(true);
      await loginStudent(studentId, password);
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message || 
        (err.code === 'ERR_NETWORK' || !err.response 
          ? 'Unable to connect to backend server. Please start the backend server (npm start).' 
          : 'Invalid Student ID or Password')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-5 col-lg-4">
            <div className="card card-college p-4 shadow-lg border-0 rounded-4">
              <div className="text-center mb-4">
                <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex p-3 mb-3">
                  <GraduationCap size={36} />
                </div>
                <h3 className="fw-bold brand-font text-dark mb-1">Student Portal</h3>
                <p className="text-muted small">Sign in with your Student ID and Password</p>
              </div>

              {/* Login Switcher Tabs */}
              <div className="d-flex bg-light p-1 rounded-3 mb-4 border">
                <button className="btn btn-sm btn-white shadow-sm flex-fill fw-semibold py-2">
                  Student Login
                </button>
                <Link to="/login/admin" className="btn btn-sm text-secondary flex-fill fw-medium py-2">
                  Admin Login
                </Link>
              </div>

              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-3">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Student ID</label>
                  <input 
                    type="text"
                    className="form-control py-2"
                    placeholder="e.g. 23A81A0001"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-dark">Password</label>
                  <input 
                    type="password"
                    className="form-control py-2"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-brand w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  disabled={loading}
                >
                  <LogIn size={18} />
                  <span>{loading ? 'Signing in...' : 'Login as Student'}</span>
                </button>
              </form>

              <div className="text-center mt-4 pt-3 border-top">
                <span className="text-muted small">
                  Don't have an account? Student accounts are created by College Admin.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentLoginPage;
