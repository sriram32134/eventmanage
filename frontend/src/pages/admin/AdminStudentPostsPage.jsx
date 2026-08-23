import React, { useState, useEffect } from 'react';
import API from '../../api/axiosInstance';
import DeleteReasonModal from '../../components/modals/DeleteReasonModal';
import { ShieldAlert, Trash2, Eye } from 'lucide-react';

const AdminStudentPostsPage = () => {
  const [studentPosts, setStudentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Moderation modal state
  const [selectedPost, setSelectedPost] = useState(null);
  const [showReasonModal, setShowReasonModal] = useState(false);

  const fetchStudentPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get('/student-posts/admin-all');
      setStudentPosts(res.data.posts || []);
    } catch (err) {
      console.error('Error fetching student posts for admin:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentPosts();
  }, []);

  const handleOpenDeleteModal = (post) => {
    setSelectedPost(post);
    setShowReasonModal(true);
  };

  const handleConfirmDelete = async (reason) => {
    if (!selectedPost) return;
    try {
      await API.delete(`/student-posts/${selectedPost._id}`, {
        data: { reason }
      });
      setShowReasonModal(false);
      setSelectedPost(null);
      fetchStudentPosts();
    } catch (err) {
      console.error('Error deleting student post:', err);
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
          <ShieldAlert className="text-danger" size={26} /> Student Post Moderation
        </h3>
        <p className="text-muted small mb-0">Review student-created collaboration posts and remove inappropriate listings with mandatory reasons</p>
      </div>

      <div className="card card-college border-0 p-4 shadow-sm bg-white">
        <h5 className="fw-bold brand-font text-dark mb-3">All Student Collaboration Posts ({studentPosts.length})</h5>

        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover small">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Removal Reason</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {studentPosts.map(p => (
                  <tr key={p._id}>
                    <td className="fw-semibold text-dark">{p.title}</td>
                    <td>
                      {p.student_id ? (
                        <div>
                          <span className="d-block text-dark fw-semibold">{p.student_id.name}</span>
                          <span className="text-muted" style={{ fontSize: '0.72rem' }}>ID: {p.student_id.student_id}</span>
                        </div>
                      ) : 'Unknown'}
                    </td>
                    <td><span className="badge bg-info text-dark">{p.requirement_type}</span></td>
                    <td>
                      <span className={`badge ${p.status === 'ACTIVE' ? 'bg-success' : p.status === 'REMOVED' ? 'bg-danger' : 'bg-secondary'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td style={{ maxWidth: '200px' }} className="text-truncate">
                      {p.status === 'REMOVED' ? (p.removal_reason || 'Removed') : '—'}
                    </td>
                    <td>{new Date(p.created_at).toLocaleDateString()}</td>
                    <td>
                      {p.status === 'ACTIVE' && (
                        <button 
                          onClick={() => handleOpenDeleteModal(p)} 
                          className="btn btn-xs btn-outline-danger d-inline-flex align-items-center gap-1"
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <DeleteReasonModal 
        isOpen={showReasonModal}
        onClose={() => setShowReasonModal(false)}
        onConfirm={handleConfirmDelete}
        postTitle={selectedPost?.title || ''}
      />
    </div>
  );
};

export default AdminStudentPostsPage;
