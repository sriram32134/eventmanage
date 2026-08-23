import React, { useState } from 'react';
import API from '../../api/axiosInstance';
import { PlusCircle, Image as ImageIcon, X, AlertCircle } from 'lucide-react';

const CreateStudentPostModal = ({ isOpen, onClose, onPostCreated }) => {
  const [title, setTitle] = useState('');
  const [requirementType, setRequirementType] = useState('Project Team');
  const [imageUrl, setImageUrl] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [expiryDate, setExpiryDate] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const presetImages = {
    'Project Team': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    'Hackathon': 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80',
    'Sports': 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80',
    'Cultural': 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=600&q=80',
    'Other': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80'
  };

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
      setError('Image upload failed. You can paste an image URL or use presets.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!title || !description || !contactInfo) {
      setError('Title, Description, and Contact Info are required.');
      return;
    }

    try {
      setLoading(true);
      const finalImage = imageUrl || presetImages[requirementType] || presetImages['Other'];

      const res = await API.post('/student-posts', {
        title,
        requirement_type: requirementType,
        image_url: finalImage,
        reason,
        description,
        contact_information: contactInfo,
        expiry_date: expiryDate || null
      });

      if (onPostCreated) onPostCreated(res.data.post);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 1050 }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content modal-content-custom p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
              <PlusCircle className="text-primary" size={20} /> Create Collaboration Post
            </h5>
            <button onClick={onClose} className="btn-close"></button>
          </div>

          {error && (
            <div className="alert alert-danger d-flex align-items-center gap-2 py-2 small mb-3">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="row g-3">
              <div className="col-md-8">
                <label className="form-label small fw-semibold">Title *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. Need a Backend Developer for Hackathon"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Requirement Type *</label>
                <select 
                  className="form-select"
                  value={requirementType}
                  onChange={(e) => setRequirementType(e.target.value)}
                >
                  <option value="Project Team">Project Team</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Sports">Sports</option>
                  <option value="Cultural">Cultural</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="col-md-12">
                <label className="form-label small fw-semibold">Reason / Purpose</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. For upcoming college cricket tournament / Web Dev competition"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>

              <div className="col-md-12">
                <label className="form-label small fw-semibold">Description *</label>
                <textarea 
                  className="form-control"
                  rows="3"
                  placeholder="Describe your requirement in detail (skills required, schedule, expectations)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Contact Information *</label>
                <input 
                  type="text" 
                  className="form-control"
                  placeholder="e.g. Phone: 9876543210 or Meet at Library Ground Floor"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  required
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
                <label className="form-label small fw-semibold">Representative Image (Preset or Upload)</label>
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
                  placeholder="Or paste image URL"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
                <div className="form-text" style={{ fontSize: '0.75rem' }}>
                  Leave blank to auto-use standard image for "{requirementType}".
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" onClick={onClose} className="btn btn-light border px-4">Cancel</button>
              <button type="submit" className="btn btn-brand px-4" disabled={loading || uploadingImage}>
                {loading ? 'Posting...' : 'Create Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateStudentPostModal;
