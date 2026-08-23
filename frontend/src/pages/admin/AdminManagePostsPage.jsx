import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axiosInstance';
import { FileText, Plus, Edit, Trash2, X, AlertCircle, Link as LinkIcon, Eye } from 'lucide-react';

const AdminManagePostsPage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingPostId, setEditingPostId] = useState(null);

  // Form State
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [category, setCategory] = useState('EVENT');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [venue, setVenue] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [refLabel, setRefLabel] = useState('');
  const [refUrl, setRefUrl] = useState('');
  const [referenceLinks, setReferenceLinks] = useState([]);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get('/posts');
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error('Error fetching admin posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadingImage(true);
      const res = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setImageUrl(res.data.url);
    } catch (err) {
      console.error('ImageKit upload error:', err);
      setError('Image upload failed.');
    } finally {
      setUploadingImage(false);
    }
  };

  const addReferenceLink = () => {
    if (!refUrl.trim()) return;
    setReferenceLinks(prev => [...prev, { label: refLabel.trim() || 'Link', url: refUrl.trim() }]);
    setRefLabel('');
    setRefUrl('');
  };

  const removeReferenceLink = (index) => {
    setReferenceLinks(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setEditingPostId(null);
    setTitle('');
    setSubtitle('');
    setCategory('EVENT');
    setImageUrl('');
    setDescription('');
    setEventDate('');
    setStartTime('');
    setEndTime('');
    setVenue('');
    setYoutubeUrl('');
    setRegistrationUrl('');
    setReferenceLinks([]);
    setError('');
    setSuccessMsg('');
  };

  const handleEditClick = (post) => {
    setEditingPostId(post._id);
    setTitle(post.title);
    setSubtitle(post.subtitle || '');
    setCategory(post.category);
    setImageUrl(post.image_url || '');
    setDescription(post.description);
    setEventDate(post.event_date ? new Date(post.event_date).toISOString().split('T')[0] : '');
    setStartTime(post.start_time || '');
    setEndTime(post.end_time || '');
    setVenue(post.venue || '');
    setYoutubeUrl(post.youtube_url || '');
    setRegistrationUrl(post.registration_url || '');
    setReferenceLinks(post.reference_links || []);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!title || !category || !description || !eventDate) {
      setError('Title, Category, Description, and Event Date are required.');
      return;
    }

    try {
      setFormLoading(true);
      const payload = {
        title,
        subtitle,
        category,
        image_url: imageUrl,
        description,
        event_date: eventDate,
        start_time: startTime,
        end_time: endTime,
        venue,
        youtube_url: youtubeUrl,
        reference_links: referenceLinks,
        registration_url: registrationUrl
      };

      if (editingPostId) {
        await API.put(`/posts/${editingPostId}`, payload);
        setSuccessMsg('Post updated successfully!');
      } else {
        await API.post('/posts', payload);
        setSuccessMsg('Post created successfully!');
      }

      resetForm();
      fetchPosts();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving post');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await API.delete(`/posts/${id}`);
      fetchPosts();
    } catch (err) {
      console.error('Error deleting post:', err);
    }
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1">Manage Activities & Posts</h3>
          <p className="text-muted small mb-0">Create, edit, or delete events, hackathons, workshops, and sports posts</p>
        </div>

        {editingPostId && (
          <button onClick={resetForm} className="btn btn-sm btn-outline-secondary">
            Cancel Editing
          </button>
        )}
      </div>

      {/* Form Container */}
      <div className="card card-college border-0 p-4 shadow-sm bg-white mb-5">
        <h5 className="fw-bold brand-font text-dark mb-3">
          {editingPostId ? 'Edit Activity Post' : 'Create New Activity Post'}
        </h5>

        {error && (
          <div className="alert alert-danger py-2 small mb-3">{error}</div>
        )}
        {successMsg && (
          <div className="alert alert-success py-2 small mb-3">{successMsg}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label small fw-semibold">Title *</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. AI & Machine Learning Workshop"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Category *</label>
              <select 
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="EVENT">Event</option>
                <option value="HACKATHON">Hackathon</option>
                <option value="SESSION">Session / Workshop</option>
                <option value="SPORTS">Sports Activity</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Event Date *</label>
              <input 
                type="date" 
                className="form-control"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Subtitle / Short Description</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. Learn fundamentals of Machine Learning"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">Start Time</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. 10:00 AM"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold">End Time</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. 1:00 PM"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Venue</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="e.g. Seminar Hall / College Ground"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">External Registration Link (Optional)</label>
              <input 
                type="url" 
                className="form-control"
                placeholder="https://forms.google.com/..."
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
              />
            </div>

            <div className="col-md-12">
              <label className="form-label small fw-semibold">Full Description *</label>
              <textarea 
                className="form-control"
                rows="4"
                placeholder="Detailed event information, topics, schedule, guidelines..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">Image (Upload via ImageKit or Paste URL)</label>
              <div className="d-flex align-items-center gap-2 mb-2">
                <input 
                  type="file" 
                  accept="image/*"
                  className="form-control form-control-sm"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && <span className="spinner-border spinner-border-sm text-primary"></span>}
              </div>
              <input 
                type="text" 
                className="form-control form-control-sm"
                placeholder="Image URL"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold">YouTube Preview URL (Optional)</label>
              <input 
                type="text" 
                className="form-control"
                placeholder="https://www.youtube.com/watch?v=..."
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
            </div>

            {/* Reference Links Add Box */}
            <div className="col-md-12">
              <label className="form-label small fw-semibold">Reference Links</label>
              <div className="d-flex gap-2 mb-2">
                <input 
                  type="text" 
                  className="form-control form-control-sm"
                  placeholder="Link Label (e.g. GitHub / Rulebook)"
                  value={refLabel}
                  onChange={(e) => setRefLabel(e.target.value)}
                />
                <input 
                  type="url" 
                  className="form-control form-control-sm"
                  placeholder="URL (https://...)"
                  value={refUrl}
                  onChange={(e) => setRefUrl(e.target.value)}
                />
                <button type="button" onClick={addReferenceLink} className="btn btn-sm btn-light border">
                  Add
                </button>
              </div>

              {referenceLinks.length > 0 && (
                <div className="d-flex flex-wrap gap-2">
                  {referenceLinks.map((lnk, idx) => (
                    <span key={idx} className="badge bg-light text-dark border p-2 d-inline-flex align-items-center gap-1">
                      <LinkIcon size={12} /> {lnk.label}: {lnk.url}
                      <X size={14} className="cursor-pointer text-danger ms-1" onClick={() => removeReferenceLink(idx)} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 mt-4">
            {editingPostId && (
              <button type="button" onClick={resetForm} className="btn btn-light border">Cancel</button>
            )}
            <button type="submit" className="btn btn-brand px-4" disabled={formLoading || uploadingImage}>
              {formLoading ? 'Saving...' : editingPostId ? 'Update Post' : 'Publish Post'}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Posts Table */}
      <div className="card card-college border-0 p-4 shadow-sm bg-white">
        <h5 className="fw-bold brand-font text-dark mb-3">All Activities ({posts.length})</h5>

        {loading ? (
          <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle table-hover small">
              <thead className="table-light">
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Event Date</th>
                  <th>Venue</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map(p => (
                  <tr key={p._id}>
                    <td className="fw-semibold text-dark">{p.title}</td>
                    <td><span className="badge bg-primary bg-opacity-10 text-primary">{p.category}</span></td>
                    <td>{new Date(p.event_date).toLocaleDateString()}</td>
                    <td>{p.venue || 'N/A'}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Link to={`/post/${p._id}`} target="_blank" className="btn btn-xs btn-outline-info p-1 px-2 d-inline-flex align-items-center gap-1" title="Show Details">
                          <Eye size={14} /> <span className="d-none d-md-inline" style={{ fontSize: '0.75rem' }}>Show Details</span>
                        </Link>
                        <button onClick={() => handleEditClick(p)} className="btn btn-xs btn-outline-primary p-1 px-2" title="Edit">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDelete(p._id)} className="btn btn-xs btn-outline-danger p-1 px-2" title="Delete">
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

export default AdminManagePostsPage;
