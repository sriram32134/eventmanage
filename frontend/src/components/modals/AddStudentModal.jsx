import React, { useState } from 'react';
import API from '../../api/axiosInstance';
import { UserPlus, Copy, Check, AlertCircle } from 'lucide-react';

const AddStudentModal = ({ isOpen, onClose, onStudentAdded }) => {
  const [studentId, setStudentId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('CSE');
  const [year, setYear] = useState('3');
  const [section, setSection] = useState('A');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [createdResult, setCreatedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!studentId || !name || !email) {
      setError('Student ID, Name, and Email are required.');
      return;
    }

    try {
      setLoading(true);
      const res = await API.post('/students', {
        student_id: studentId,
        name,
        email,
        department,
        year,
        section
      });

      setCreatedResult(res.data);
      if (onStudentAdded) onStudentAdded(res.data.student);
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating student account');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCredentials = () => {
    if (!createdResult) return;
    const text = `Student ID: ${createdResult.student.student_id}\nTemporary Password: ${createdResult.temporary_password}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleResetAndClose = () => {
    setStudentId('');
    setName('');
    setEmail('');
    setDepartment('CSE');
    setYear('3');
    setSection('A');
    setCreatedResult(null);
    setError('');
    onClose();
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content modal-content-custom p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <UserPlus className="text-primary" size={20} /> Add New Student
            </h5>
            <button onClick={handleResetAndClose} className="btn-close"></button>
          </div>

          {createdResult ? (
            <div className="text-center py-3">
              <div className="bg-success bg-opacity-10 text-success rounded-circle d-inline-flex p-3 mb-2">
                <Check size={36} />
              </div>
              <h5 className="fw-bold text-success mb-2">Student Account Created!</h5>

              <div className="bg-light p-3 rounded-3 text-start mb-3 border">
                <div className="mb-1"><strong>Name:</strong> {createdResult.student.name}</div>
                <div className="mb-1"><strong>Student ID:</strong> <span className="badge bg-primary fs-6">{createdResult.student.student_id}</span></div>
                <div className="mb-1"><strong>Temporary Password:</strong> <code className="fs-6 text-danger">{createdResult.temporary_password}</code></div>
                <div className="text-muted small mt-2" style={{ fontSize: '0.78rem' }}>
                  * The student will be prompted to set a new password on their first login.
                </div>
              </div>

              <button 
                onClick={handleCopyCredentials} 
                className="btn btn-outline-primary w-100 mb-2 d-flex align-items-center justify-content-center gap-2"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Credentials Copied!' : 'Copy Credentials'}
              </button>

              <button onClick={handleResetAndClose} className="btn btn-brand w-100">
                Done
              </button>
            </div>
          ) : (
            <>
              {error && (
                <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small mb-3">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Student ID *</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="e.g. 23A81A0001"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Student Name *</label>
                  <input 
                    type="text" 
                    className="form-control"
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Email *</label>
                  <input 
                    type="email" 
                    className="form-control"
                    placeholder="e.g. rahul@college.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-md-5">
                    <label className="form-label small fw-semibold">Department *</label>
                    <select 
                      className="form-select form-select-sm"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    >
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="MECH">MECH</option>
                      <option value="CHEMICAL">CHEMICAL</option>
                      <option value="EEE">EEE</option>
                      <option value="DE">DE / IT</option>
                      <option value="CIVIL">CIVIL</option>
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-semibold">Year *</label>
                    <select 
                      className="form-select form-select-sm"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                    >
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Section</label>
                    <input 
                      type="text" 
                      className="form-control form-control-sm"
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button type="button" onClick={handleResetAndClose} className="btn btn-light border">Cancel</button>
                  <button type="submit" className="btn btn-brand px-4" disabled={loading}>
                    {loading ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AddStudentModal;
