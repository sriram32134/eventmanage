import React from 'react';
import { Megaphone, Calendar, AlertCircle, Clock } from 'lucide-react';

const AnnouncementCard = ({ announcement, isHighlightedBanner = false }) => {
  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'URGENT':
        return <span className="urgent-badge bg-danger text-white">URGENT</span>;
      case 'IMPORTANT':
        return <span className="urgent-badge bg-warning text-dark">IMPORTANT</span>;
      default:
        return <span className="badge bg-secondary bg-opacity-10 text-secondary">NOTICE</span>;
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

  if (isHighlightedBanner) {
    return (
      <div className="highlight-banner position-relative">
        <div className="d-flex align-items-center justify-content-between mb-2">
          <div className="d-flex align-items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-3 d-flex align-items-center justify-content-center">
              <Megaphone size={20} />
            </div>
            <span className="fw-bold text-primary brand-font">IMPORTANT ANNOUNCEMENT</span>
          </div>
          {getPriorityBadge(announcement.priority)}
        </div>

        <h4 className="fw-bold text-dark mb-2">{announcement.title}</h4>
        <p className="text-secondary mb-3" style={{ fontSize: '0.95rem', lineHeight: '1.5' }}>
          {announcement.description}
        </p>

        <div className="d-flex align-items-center justify-content-between text-muted small border-top pt-2" style={{ fontSize: '0.8rem' }}>
          <div className="d-flex align-items-center gap-1">
            <Calendar size={14} />
            <span>Posted: {formatDate(announcement.created_at)}</span>
          </div>
          {announcement.expiry_date && (
            <div className="d-flex align-items-center gap-1 text-danger">
              <Clock size={14} />
              <span>Expires: {formatDate(announcement.expiry_date)}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="card card-college border-0 h-100 p-3">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <div className="d-flex align-items-center gap-2">
          <Megaphone size={18} className="text-primary" />
          <span className="fw-bold small text-primary">ANNOUNCEMENT</span>
        </div>
        {getPriorityBadge(announcement.priority)}
      </div>

      <h5 className="fw-bold text-dark fs-6 mb-2">{announcement.title}</h5>
      <p className="text-secondary small mb-3 flex-grow-1" style={{ fontSize: '0.88rem', lineHeight: '1.4' }}>
        {announcement.description}
      </p>

      {announcement.image_url && (
        <div className="mb-3 rounded-3 overflow-hidden" style={{ maxHeight: '180px' }}>
          <img src={announcement.image_url} alt={announcement.title} className="w-100 h-100 object-fit-cover" />
        </div>
      )}

      <div className="d-flex align-items-center justify-content-between text-muted small border-top pt-2" style={{ fontSize: '0.78rem' }}>
        <span>{formatDate(announcement.created_at)}</span>
        {announcement.expiry_date && (
          <span className="text-danger">Expires: {formatDate(announcement.expiry_date)}</span>
        )}
      </div>
    </div>
  );
};

export default AnnouncementCard;
