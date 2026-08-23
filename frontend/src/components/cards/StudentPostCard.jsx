import React, { useState } from 'react';
import { Users, Phone, Calendar, Star, AlertTriangle, ShieldAlert } from 'lucide-react';
import API from '../../api/axiosInstance';

const StudentPostCard = ({ post, isSavedInitial = false, isMyPost = false, isStudent = true }) => {
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [saveLoading, setSaveLoading] = useState(false);

  const defaultImages = {
    'Project Team': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=600&q=80',
    'Hackathon': 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80',
    'Sports': 'https://images.unsplash.com/photo-1517649763962-0c623266010b?auto=format&fit=crop&w=600&q=80',
    'Cultural': 'https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?auto=format&fit=crop&w=600&q=80',
    'Other': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80'
  };

  const handleSave = async () => {
    if (!isStudent || saveLoading) return;
    try {
      setSaveLoading(true);
      if (isSaved) {
        await API.delete(`/saved-posts/${post._id}`);
        setIsSaved(false);
      } else {
        await API.post('/saved-posts', {
          post_id: post._id,
          post_type: 'STUDENT_POST'
        });
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Error toggling save for student post:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="card card-college h-100 border-0">
      <div className="card-img-wrapper" style={{ height: '160px' }}>
        <img 
          src={post.image_url || defaultImages[post.requirement_type] || defaultImages['Other']} 
          alt={post.title} 
        />
        <span className="badge-category bg-info text-dark fw-bold">{post.requirement_type}</span>
        {post.status && post.status !== 'ACTIVE' && (
          <span className={`badge-updated ${post.status === 'REMOVED' ? 'bg-danger' : 'bg-secondary'}`}>
            {post.status}
          </span>
        )}
      </div>

      <div className="card-body p-3 d-flex flex-column">
        <h5 className="fw-bold mb-1 text-dark fs-6">{post.title}</h5>
        
        {post.reason && (
          <p className="text-primary small mb-2 fw-semibold" style={{ fontSize: '0.82rem' }}>
            Reason: {post.reason}
          </p>
        )}

        <p className="text-secondary small mb-3 flex-grow-1" style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
          {post.description}
        </p>

        {/* Student Author Details */}
        {post.student_id && (
          <div className="bg-light p-2 rounded-3 mb-2 d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <Users size={16} className="text-secondary" />
              <div>
                <span className="fw-semibold small d-block leading-tight text-dark">
                  {post.student_id.name || 'Student'}
                </span>
                <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                  {post.student_id.department} {post.student_id.year ? `• Year ${post.student_id.year}` : ''}
                </span>
              </div>
            </div>
            <span className="badge bg-secondary bg-opacity-10 text-secondary" style={{ fontSize: '0.7rem' }}>
              {post.student_id.student_id}
            </span>
          </div>
        )}

        {/* Contact Info */}
        <div className="d-flex align-items-center gap-2 text-dark small mb-2 p-2 bg-blue-light rounded-3" style={{ backgroundColor: '#eff6ff' }}>
          <Phone size={14} className="text-primary flex-shrink-0" />
          <span className="fw-medium text-break" style={{ fontSize: '0.82rem' }}>
            Contact: {post.contact_information}
          </span>
        </div>

        {/* Expiry Date */}
        {post.expiry_date && (
          <div className="d-flex align-items-center gap-1 text-muted small mb-2" style={{ fontSize: '0.78rem' }}>
            <Calendar size={13} />
            <span>Expires: {formatDate(post.expiry_date)}</span>
          </div>
        )}

        {/* Removal Reason Callout if post was removed by Admin */}
        {post.status === 'REMOVED' && post.removal_reason && (
          <div className="removal-reason-alert mt-2">
            <div className="d-flex align-items-center gap-1 fw-bold mb-1">
              <ShieldAlert size={16} /> Removed by Admin
            </div>
            <p className="mb-0" style={{ fontSize: '0.82rem' }}>
              <strong>Reason:</strong> {post.removal_reason}
            </p>
          </div>
        )}

        {isStudent && !isMyPost && post.status === 'ACTIVE' && (
          <div className="pt-2 border-top mt-auto text-end">
            <button 
              onClick={handleSave}
              disabled={saveLoading}
              className={`btn btn-sm ${isSaved ? 'btn-warning text-dark' : 'btn-light border'} rounded-pill px-3 d-inline-flex align-items-center gap-1`}
              style={{ fontSize: '0.8rem' }}
            >
              <Star size={14} fill={isSaved ? '#000000' : 'none'} />
              <span>{isSaved ? 'Saved' : 'Save Post'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentPostCard;
