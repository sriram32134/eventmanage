import React, { useState, useEffect } from 'react';
import API from '../../api/axiosInstance';
import { Megaphone, Plus, Star, Edit, Trash2, AlertCircle } from 'lucide-react';

const AdminAnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('NORMAL');
  const [imageUrl, setImageUrl] = useState('');
  const [isHighlighted, setIsHighlighted] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');

  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await API.get('/announcements/admin-all');
      setAnnouncements(res.data.announcements || []);
    } catch (err) {
      console.error('Error fetching admin announcements:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setPriority('NORMAL');
    setImageUrl('');
    setIsHighlighted(false);
    setExpiryDate('');
    setError('');
    setSuccessMsg('');
  };

  const handleEditClick = (ann) => {
    setEditingId(ann._id);
    setTitle(ann.title);
    setDescription(ann.description);
    setPriority(ann.priority || 'NORMAL');
    setImageUrl(ann.image_url || '');
    setIsHighlighted(!!ann.is_highlighted);
    setExpiryDate(ann.expiry_date ? new Date(ann.expiry_date).toISOString().split('T')[0] : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!title || !description) {
      setError('Title and Description are required.');
      return;
    }

    try {
      setFormLoading(true);
      const payload = {
        title,
        description,
        priority,
        image_url: imageUrl,
        is_highlighted: isHighlighted,
        expiry_date: expiryDate || null
      };

      if (editingId) {
        await API.put(`/announcements/${editingId}`, payload);
        setSuccessMsg('Announcement updated successfully!');
      } else {
        await API.post('/announcements', payload);
        setSuccessMsg('Announcement posted successfully!');
      }

      resetForm();
      fetchAnnouncements();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving announcement');
    } finally {
      setFormLoading(false);
    }
  };

  const toggleHighlight = async (id) => {
    try {
      await API.patch(`/announcements/${id}/highlight`);
      fetchAnnouncements();
    } catch (err) {
      console.error('Error toggling highlight status:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await API.delete(`/announcements/${id}`);
      fetchAnnouncements();
    } catch (err) {
      console.error('Error deleting announcement:', err);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1">Manage Announcements</h3>
          <p className="text-muted small mb-0">Publish official college notices, highlight critical updates, and set expiry dates</p>
        </div>

        {editingId && (
          <button onClick={resetForm} className="btn btn-sm btn-outline-secondary">
            Cancel Editing
          </button>
        )}
      </div>

      {/* Form Card */}
      <div className="card card-college border-0 p-4 shadow-sm bg-white mb-5">
        <h5 className="fw-bold brand-font text-dark mb-3">
          {editingId ? 'Edit Announcement' : 'Post New Announcement'}
        </h5>

        {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
        {successMsg && <div className="alert alert-success py-2 small mb-3">{successMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-8">
              <label className="form-label small fw-semibold">Title *</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. Semester Exam Timetable Updated"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label small fw-semibold">Priority</label>
              <select 
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="NORMAL">NORMAL</option>
                <option value="IMPORTANT">IMPORTANT</option>
                <option value="URGENT">URGENT</option>
              </select>
            </div>

            <div className="col-md-12">
              <label className="form-label small fw-semibold">Description *</label>
              <textarea 
                className="form-control"
                rows="3"
                placeholder="Full notice content..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Image URL (Optional)</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="https://..."
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Expiry Date (Optional)</label>
              <input 
                type="date" 
                className="form-control"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
              />
            </div>

            <div className="col-md-12">
              <div className="form-check form-switch mt-2">
                <input 
                  className="form-check-input" 
                  type="checkbox" 
                  id="highlightSwitch"
                  checked={isHighlighted}
                  onChange={(e) => setIsHighlighted(e.target.checked)}
                />
                <label className="form-check-label fw-semibold small text-dark" htmlFor="highlightSwitch">
                  ⭐ Highlight Announcement on Student Home Page Banner
                </label>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4">
            {editingId && (
              <button type="button" onClick={resetForm} className="btn btn-light border">Cancel</button>
            )}
            <button type="submit" className="btn btn-brand px-4" disabled={formLoading}>
              {formLoading ? 'Publishing...' : editingId ? 'Update Announcement' : 'Publish Announcement'}
            </button>
          </div>
        </form>
      </div>

      {/* Announcements Table */}
      <div className="card card-college border-0 p-4 shadow-sm bg-white">
        <h5 className="fw-bold brand-font text-dark mb-3">All Announcements ({announcements.length})</h5>

        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover small">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Priority</th>
                  <th>Highlighted</th>
                  <th>Created Date</th>
                  <th>Expiry Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {announcements.map(a => (
                  <tr key={a._id}>
                    <td className="fw-semibold text-dark">{a.title}</td>
                    <td>
                      <span className={`badge ${a.priority === 'URGENT' ? 'bg-danger' : a.priority === 'IMPORTANT' ? 'bg-warning text-dark' : 'bg-secondary'}`}>
                        {a.priority}
                      </span>
                    </td>
                    <td>
                      <button 
                        onClick={() => toggleHighlight(a._id)}
                        className={`btn btn-xs ${a.is_highlighted ? 'btn-warning text-dark' : 'btn-light border'} rounded-pill px-2`}
                      >
                        {a.is_highlighted ? '★ Highlighted' : '☆ Highlight'}
                      </button>
                    </td>
                    <td>{new Date(a.created_at).toLocaleDateString()}</td>
                    <td>{a.expiry_date ? new Date(a.expiry_date).toLocaleDateString() : 'No expiry'}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <button onClick={() => handleEditClick(a)} className="btn btn-xs btn-outline-primary p-1 px-2">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDelete(a._id)} className="btn btn-xs btn-outline-danger p-1 px-2">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminAnnouncementsPage;
