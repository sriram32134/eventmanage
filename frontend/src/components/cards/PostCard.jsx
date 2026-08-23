import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Star, Clock } from 'lucide-react';
import API from '../../api/axiosInstance';

const PostCard = ({ post, isSavedInitial = false, onSaveToggle, isStudent = true }) => {
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [saveLoading, setSaveLoading] = useState(false);

  const defaultImages = {
    EVENT: 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=600&q=80',
    HACKATHON: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=600&q=80',
    SESSION: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80',
    SPORTS: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=600&q=80'
  };

  const isRecentlyUpdated = () => {
    if (!post.updated_at || !post.created_at) return false;
    const updatedTime = new Date(post.updated_at).getTime();
    const createdTime = new Date(post.created_at).getTime();
    const diffHours = (updatedTime - createdTime) / (1000 * 3600);
    // Updated if updated at least 10 minutes after creation, and within last 72 hours
    const ageHours = (new Date().getTime() - updatedTime) / (1000 * 3600);
    return diffHours > 0.1 && ageHours < 72;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isStudent || saveLoading) return;

    try {
      setSaveLoading(true);
      if (isSaved) {
        await API.delete(`/saved-posts/${post._id}`);
        setIsSaved(false);
      } else {
        await API.post('/saved-posts', {
          post_id: post._id,
          post_type: 'ADMIN_POST'
        });
        setIsSaved(true);
      }
      if (onSaveToggle) onSaveToggle(post._id, !isSaved);
    } catch (err) {
      console.error('Error toggling save status:', err);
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
      <div className="card-img-wrapper">
        <img 
          src={post.image_url || defaultImages[post.category] || defaultImages.EVENT} 
          alt={post.title} 
        />
        <span className="badge-category">{post.category}</span>
        {isRecentlyUpdated() && (
          <span className="badge-updated">UPDATED</span>
        )}
      </div>

      <div className="card-body p-3 d-flex flex-column">
        <h5 className="fw-bold mb-1 text-dark fs-6 line-clamp-1">{post.title}</h5>
        {post.subtitle && (
          <p className="text-secondary small mb-2 line-clamp-1" style={{ fontSize: '0.82rem' }}>
            {post.subtitle}
          </p>
        )}

        <div className="d-flex flex-column gap-1 my-2 text-muted small" style={{ fontSize: '0.8rem' }}>
          <div className="d-flex align-items-center gap-1">
            <Calendar size={14} className="text-primary" />
            <span>{formatDate(post.event_date)}</span>
            {post.start_time && <span>• {post.start_time}</span>}
          </div>
          {post.venue && (
            <div className="d-flex align-items-center gap-1">
              <MapPin size={14} className="text-primary" />
              <span className="line-clamp-1">{post.venue}</span>
            </div>
          )}
        </div>

        <div className="mt-auto pt-2 d-flex justify-content-between align-items-center border-top">
          <Link to={`/post/${post._id}`} className="btn btn-sm btn-outline-primary fw-semibold px-3 rounded-3">
            View Details
          </Link>

          {isStudent && (
            <button 
              onClick={handleSave} 
              disabled={saveLoading}
              className={`btn btn-sm ${isSaved ? 'btn-warning text-dark' : 'btn-light border'} rounded-circle p-2`}
              title={isSaved ? 'Remove from saved' : 'Save event'}
            >
              <Star size={16} fill={isSaved ? '#000000' : 'none'} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostCard;
