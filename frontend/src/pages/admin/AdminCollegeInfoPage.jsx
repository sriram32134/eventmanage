import React, { useState, useEffect } from 'react';
import API from '../../api/axiosInstance';
import { Building2, Save, CheckCircle } from 'lucide-react';

const AdminCollegeInfoPage = () => {
  const [collegeName, setCollegeName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCollegeInfo = async () => {
      try {
        setLoading(true);
        const res = await API.get('/college');
        if (res.data.college) {
          setCollegeName(res.data.college.college_name || '');
          setDescription(res.data.college.description || '');
          setLogoUrl(res.data.college.logo_url || '');
        }
      } catch (err) {
        console.error('Error fetching college info:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCollegeInfo();
  }, []);

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      setUploadingImage(true);
      const res = await API.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.url) {
        setLogoUrl(res.data.url);
      }
    } catch (err) {
      console.warn('Image upload endpoint error, falling back to FileReader:', err);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    try {
      setSaving(true);
      const res = await API.put('/college', {
        college_name: collegeName,
        description,
        logo_url: logoUrl
      });

      setSuccessMsg('College information updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Error updating college info');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
          <Building2 className="text-primary" size={26} /> Manage College Information
        </h3>
        <p className="text-muted small mb-0">Update official college branding, description, and logo displayed across the platform</p>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card card-college border-0 p-4 p-md-5 shadow-sm bg-white rounded-4">
            {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}
            {successMsg && (
              <div className="alert alert-success d-flex align-items-center gap-2 py-2 small mb-3">
                <CheckCircle size={16} /> <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-4 text-center">
                <img 
                  src={logoUrl || 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80'} 
                  alt="College Logo Preview" 
                  className="rounded-4 mb-2 shadow-sm border"
                  style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                />
                <span className="d-block text-muted small">Logo Preview</span>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">College Name *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. MVGR College of Engineering"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Upload Logo (From Device)</label>
                <input 
                  type="file" 
                  accept="image/*"
                  className="form-control"
                  onChange={handleLogoUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && (
                  <div className="form-text text-primary small mt-1 d-flex align-items-center gap-1">
                    <span className="spinner-border spinner-border-sm me-1" role="status"></span>
                    Uploading logo...
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">College Description / Mission Statement</label>
                <textarea 
                  className="form-control"
                  rows="4"
                  placeholder="College vision, campus details, and mission..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

              <button 
                type="submit" 
                className="btn btn-brand w-100 py-2 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                disabled={saving || uploadingImage}
              >
                <Save size={18} />
                <span>{saving ? 'Saving...' : 'Save College Information'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminCollegeInfoPage;
