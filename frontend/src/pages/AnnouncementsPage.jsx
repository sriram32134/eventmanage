import React, { useState, useEffect } from 'react';
import API from '../api/axiosInstance';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import { Megaphone } from 'lucide-react';

const AnnouncementsPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        setLoading(true);
        const res = await API.get('/announcements');
        setAnnouncements(res.data.announcements || []);
      } catch (err) {
        console.error('Error fetching announcements:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, []);

  return (
    <div className="container py-4">
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
          <Megaphone className="text-primary" size={26} /> College Announcements
        </h3>
        <p className="text-muted small mb-0">Official notices, examination schedules, placement training, and college updates</p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : announcements.length === 0 ? (
        <div className="bg-white p-5 text-center rounded-4 border text-muted">
          No active college announcements at the moment.
        </div>
      ) : (
        <div className="row g-4">
          {announcements.map(ann => (
            <div key={ann._id} className="col-md-6 col-lg-4">
              <AnnouncementCard announcement={ann} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnnouncementsPage;
