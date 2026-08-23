import React, { useState, useEffect } from 'react';
import API from '../../api/axiosInstance';
import AddStudentModal from '../../components/modals/AddStudentModal';
import { UserPlus, Users, Key, Search, Trash2 } from 'lucide-react';

const AdminManageStudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Filter & Search states
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const departments = ['ALL', 'CSE', 'ECE', 'MECH', 'CHEMICAL', 'EEE', 'DE', 'CIVIL'];
  const years = [
    { label: 'All Years', value: 'ALL' },
    { label: '1st Year', value: '1' },
    { label: '2nd Year', value: '2' },
    { label: '3rd Year', value: '3' },
    { label: '4th Year', value: '4' }
  ];

  const fetchStudents = async () => {
    try {
      setLoading(true);
      let url = `/students?department=${selectedDept}&year=${selectedYear}`;
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await API.get(url);
      setStudents(res.data.students || []);
    } catch (err) {
      console.error('Error fetching students list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [selectedDept, selectedYear, searchQuery]);

  const handleStudentAdded = () => {
    fetchStudents();
  };

  const handleDeleteStudent = async (student) => {
    const targetId = student._id || student.student_id;
    if (!window.confirm(`Are you sure you want to delete student account for "${student.name}" (${student.student_id})?`)) {
      return;
    }

    try {
      await API.delete(`/students/${targetId}`);
      setStudents(prev => prev.filter(s => (s._id !== targetId && s.student_id !== targetId)));
    } catch (err) {
      console.error('Error deleting student account:', err);
      // Fallback try deleting by student.student_id if mongo id failed
      if (student.student_id && targetId !== student.student_id) {
        try {
          await API.delete(`/students/${student.student_id}`);
          setStudents(prev => prev.filter(s => s.student_id !== student.student_id));
          return;
        } catch (retryErr) {
          console.error('Retry delete failed:', retryErr);
        }
      }
      alert(err.response?.data?.message || 'Error deleting student account');
    }
  };

  // Client-side filtering pass for smooth instant UI response
  const filteredStudents = students.filter(s => {
    // Dept check
    if (selectedDept !== 'ALL') {
      const sDept = (s.department || '').toUpperCase();
      if (selectedDept === 'DE') {
        if (!sDept.includes('DE') && !sDept.includes('IT')) return false;
      } else if (!sDept.includes(selectedDept)) {
        return false;
      }
    }

    // Year check
    if (selectedYear !== 'ALL') {
      const sYear = (s.year || '').toString();
      if (!sYear.includes(selectedYear)) return false;
    }

    // Search query check
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const sName = (s.name || '').toLowerCase();
      const sId = (s.student_id || '').toLowerCase();
      const sEmail = (s.email || '').toLowerCase();
      if (!sName.includes(q) && !sId.includes(q) && !sEmail.includes(q)) {
        return false;
      }
    }

    return true;
  });

  return (
    <div className="container py-4">
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
            <Users className="text-primary" size={24} /> Manage Student Accounts
          </h3>
          <p className="text-muted small mb-0">Create, filter, search, and manage registered student accounts</p>
        </div>

        <button 
          onClick={() => setShowAddModal(true)}
          className="btn btn-brand d-inline-flex align-items-center gap-2 mt-3 mt-md-0 fw-semibold"
        >
          <UserPlus size={16} /> Add Student
        </button>
      </div>

      {/* Department Filter Pills */}
      <div className="mb-3">
        <label className="form-label small fw-semibold text-muted mb-2 d-block">Department Filter:</label>
        <div className="d-flex flex-wrap gap-2">
          {departments.map(dept => (
            <button
              key={dept}
              onClick={() => setSelectedDept(dept)}
              className={`category-pill py-1 px-3 ${selectedDept === dept ? 'active' : ''}`}
              style={{ fontSize: '0.78rem' }}
            >
              {dept === 'DE' ? 'DE / IT' : dept}
            </button>
          ))}
        </div>
      </div>

      {/* Year Filter & Search Bar Row */}
      <div className="row g-3 mb-4 align-items-center">
        <div className="col-md-4 col-lg-3">
          <label className="form-label small fw-semibold text-muted mb-1">Academic Year:</label>
          <select 
            className="form-select form-select-sm bg-white"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {years.map(y => (
              <option key={y.value} value={y.value}>{y.label}</option>
            ))}
          </select>
        </div>

        <div className="col-md-8 col-lg-6 ms-auto">
          <label className="form-label small fw-semibold text-muted mb-1">Search Student:</label>
          <div className="position-relative">
            <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={16} />
            <input 
              type="text" 
              className="form-control form-control-sm ps-5 bg-white border rounded-3"
              placeholder="Search by Name or Student ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="card card-college border-0 p-4 shadow-sm bg-white">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="fw-bold brand-font text-dark mb-0">
            Registered Students ({filteredStudents.length})
          </h6>
          {(selectedDept !== 'ALL' || selectedYear !== 'ALL' || searchQuery) && (
            <button 
              onClick={() => { setSelectedDept('ALL'); setSelectedYear('ALL'); setSearchQuery(''); }}
              className="btn btn-xs btn-link text-decoration-none text-danger"
            >
              Reset Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary" role="status"></div></div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-5 text-muted">
            <Users size={40} className="opacity-25 mb-2" />
            <p className="small mb-2">No student accounts found matching your filter criteria.</p>
            <button onClick={() => setShowAddModal(true)} className="btn btn-sm btn-brand">Add New Student</button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover small">
              <thead className="table-light">
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Section</th>
                  <th>Password Status</th>
                  <th>Created Date</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s, idx) => (
                  <tr key={s._id || s.student_id || idx}>
                    <td><span className="badge bg-primary fs-6">{s.student_id}</span></td>
                    <td className="fw-semibold text-dark">{s.name}</td>
                    <td>{s.email}</td>
                    <td><span className="badge bg-light text-dark border">{s.department || 'CSE'}</span></td>
                    <td>{s.year ? `Yr ${s.year}` : 'Yr 3'}</td>
                    <td>{s.section || 'A'}</td>
                    <td>
                      {s.is_temporary_password ? (
                        <span className="badge bg-warning text-dark d-inline-flex align-items-center gap-1">
                          <Key size={11} /> Temporary
                        </span>
                      ) : (
                        <span className="badge bg-success">Active / Set</span>
                      )}
                    </td>
                    <td>{s.created_at ? new Date(s.created_at).toLocaleDateString() : 'Recent'}</td>
                    <td className="text-end">
                      <button 
                        onClick={() => handleDeleteStudent(s)} 
                        className="btn btn-xs btn-outline-danger p-1 px-2 border-0"
                        title="Delete Student Account"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Student Modal */}
      <AddStudentModal 
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onStudentAdded={handleStudentAdded}
      />
    </div>
  );
};

export default AdminManageStudentsPage;
