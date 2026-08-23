import React, { useState, useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Lock, CheckCircle, AlertCircle, X } from 'lucide-react';

const ForceChangePasswordModal = () => {
  const { showPasswordChangeModal, setShowPasswordChangeModal, changePassword } = useContext(AuthContext);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!showPasswordChangeModal) return null;

  const handleClose = () => {
    setShowPasswordChangeModal(false);
    setNewPassword('');
    setConfirmPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);
      await changePassword(newPassword);
      setSuccess(true);
      setTimeout(() => handleClose(), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block tab-modal-backdrop" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content modal-content-custom border-0 p-4 position-relative">
          <button 
            type="button" 
            onClick={handleClose} 
            className="btn-close position-absolute top-0 end-0 m-3"
            aria-label="Close"
          ></button>

          <div className="text-center mb-3">
            <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex p-3 mb-2">
              <Lock size={32} />
            </div>
            <h4 className="fw-bold mb-1">Set New Password</h4>
            <p className="text-muted small">
              Please enter your new password to update your account credentials.
            </p>
          </div>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 small py-2">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="text-center py-3">
              <CheckCircle size={48} className="text-success mb-2" />
              <h5 className="fw-bold text-success">Password Updated!</h5>
              <p className="small text-muted mb-0">Closing dialog...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">New Password</label>
                <input 
                  type="password"
                  className="form-control"
                  placeholder="Enter new password (min 6 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">Confirm New Password</label>
                <input 
                  type="password"
                  className="form-control"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="d-flex gap-2">
                <button 
                  type="button" 
                  onClick={handleClose} 
                  className="btn btn-light border flex-fill py-2"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-brand flex-fill py-2 d-flex align-items-center justify-content-center gap-2"
                  disabled={loading}
                >
                  {loading ? 'Updating...' : 'Save & Continue'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForceChangePasswordModal;
