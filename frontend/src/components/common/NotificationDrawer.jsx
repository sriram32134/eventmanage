import React, { useContext } from 'react';
import { NotificationContext } from '../../context/NotificationContext';
import { Bell, Check, X, Trash2, Info, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';

const NotificationDrawer = ({ isOpen, onClose }) => {
  const { notifications, unreadCount, markRead, dismissNotification, clearAll } = useContext(NotificationContext);

  if (!isOpen) return null;

  const getNotifIcon = (type) => {
    switch (type) {
      case 'IMPORTANT_ANNOUNCEMENT':
        return <AlertTriangle className="text-danger" size={18} />;
      case 'NEW_ANNOUNCEMENT':
        return <Info className="text-primary" size={18} />;
      case 'NEW_EVENT':
        return <Sparkles className="text-success" size={18} />;
      case 'UPDATED_EVENT':
        return <RefreshCw className="text-warning" size={18} />;
      case 'POST_REMOVED':
        return <AlertTriangle className="text-danger" size={18} />;
      default:
        return <Bell className="text-primary" size={18} />;
    }
  };

  const timeAgo = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  return (
    <div className="position-absolute end-0 top-100 mt-2 z-3" style={{ width: '360px' }}>
      <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
        <div className="card-header bg-white border-bottom py-3 px-3 d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2">
            <Bell size={18} className="text-primary" />
            <h6 className="mb-0 fw-bold">Notifications</h6>
            {unreadCount > 0 && (
              <span className="badge bg-primary rounded-pill">{unreadCount} new</span>
            )}
          </div>
          {notifications.length > 0 && (
            <button 
              onClick={clearAll}
              className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center gap-1 py-1 px-2 font-size-xs"
              style={{ fontSize: '0.8rem' }}
            >
              <Trash2 size={13} /> Clear All
            </button>
          )}
        </div>

        <div className="card-body p-0 overflow-auto" style={{ maxHeight: '380px' }}>
          {notifications.length === 0 ? (
            <div className="text-center py-4 text-muted">
              <Bell size={32} className="opacity-25 mb-2" />
              <p className="small mb-0">No notifications right now</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif._id} 
                className={`notification-item d-flex align-items-start gap-2 p-3 border-bottom ${!notif.is_read ? 'bg-light-blue' : ''}`}
                style={{ backgroundColor: !notif.is_read ? '#f0f7ff' : '#ffffff' }}
              >
                <div className="mt-1">{getNotifIcon(notif.type)}</div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-baseline mb-1">
                    <span className="fw-semibold small text-dark">{notif.title}</span>
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>{timeAgo(notif.created_at)}</span>
                  </div>
                  <p className="mb-2 text-secondary" style={{ fontSize: '0.82rem', lineHeight: '1.3' }}>
                    {notif.message}
                  </p>
                  <div className="d-flex gap-2">
                    {!notif.is_read && (
                      <button 
                        onClick={() => markRead(notif._id)} 
                        className="btn btn-xs btn-light text-primary py-0 px-2 border"
                        style={{ fontSize: '0.75rem' }}
                      >
                        <Check size={12} className="me-1" /> Mark Read
                      </button>
                    )}
                    <button 
                      onClick={() => dismissNotification(notif._id)} 
                      className="btn btn-xs btn-light text-muted py-0 px-2 border"
                      style={{ fontSize: '0.75rem' }}
                    >
                      <X size={12} className="me-1" /> Dismiss
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationDrawer;
