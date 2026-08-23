import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ShieldCheck, LogIn, AlertCircle } from 'lucide-react';

const AdminLoginPage = () => {
  const [email, setEmail] = useState('admin@gmail.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { loginAdmin } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please enter Admin Email and Password');
      return;
    }

    try {
      setLoading(true);
      await loginAdmin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.message || 
        (err.code === 'ERR_NETWORK' || !err.response 
          ? 'Unable to connect to backend server. Please start the backend server (npm start).' 
          : 'Invalid Admin Credentials')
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
                <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-inline-flex p-3 mb-3">
                  <ShieldCheck size={36} />
                </div>
                <h3 className="fw-bold brand-font text-dark mb-1">Admin Portal</h3>
                <p className="text-muted small">Sign in with Administrator Credentials</p>
              </div>

              {/* Login Switcher Tabs */}
              <div className="d-flex bg-light p-1 rounded-3 mb-4 border">
                <Link to="/login/student" className="btn btn-sm text-secondary flex-fill fw-medium py-2">
                  Student Login
                </Link>
                <button className="btn btn-sm btn-white shadow-sm flex-fill fw-semibold py-2">
                  Admin Login
                </button>
              </div>

              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 small py-2 mb-3">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-dark">Admin Email</label>
                  <input 
                    type="email"
                    className="form-control py-2"
                    placeholder="e.g. admin@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-semibold text-dark">Password</label>
                  <input 
                    type="password"
                    className="form-control py-2"
                    placeholder="Enter admin password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button 
                  type="submit" 
                  className="btn btn-danger w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                  disabled={loading}
                >
                  <LogIn size={18} />
                  <span>{loading ? 'Signing in...' : 'Login as Admin'}</span>
                </button>
              </form>

              <div className="bg-light p-3 rounded-3 mt-4 text-center border">
                <span className="text-muted d-block small mb-1">Demo Credentials:</span>
                <code className="d-block small text-dark">Email: admin@gmail.com</code>
                <code className="d-block small text-dark">Password: admin123</code>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
