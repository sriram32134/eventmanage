import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

const DeleteReasonModal = ({ isOpen, onClose, onConfirm, postTitle }) => {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('A deletion reason is required for student post moderation.');
      return;
    }
    onConfirm(reason.trim());
    setReason('');
    setError('');
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1060 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content modal-content-custom p-4">
          <div className="text-center mb-3">
            <div className="bg-danger bg-opacity-10 text-danger rounded-circle d-inline-flex p-3 mb-2">
              <AlertTriangle size={32} />
            </div>
            <h5 className="fw-bold text-danger mb-1">Remove Student Post</h5>
            <p className="text-muted small">
              Post: <strong>"{postTitle}"</strong>
            </p>
          </div>

          {error && (
            <div className="alert alert-danger py-2 small mb-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Removal Reason *</label>
              <textarea 
                className="form-control"
                rows="3"
                placeholder="e.g. Incomplete contact information, inappropriate content, or expired request..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              ></textarea>
              <div className="form-text" style={{ fontSize: '0.78rem' }}>
                This reason will be visible to the student in their "My Posts" section.
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" onClick={onClose} className="btn btn-light border">Cancel</button>
              <button type="submit" className="btn btn-danger fw-semibold px-4">
                Confirm Removal
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DeleteReasonModal;
