import React, { useState, useEffect } from 'react';
import API from '../api/axiosInstance';
import { Building2, Info, CheckCircle } from 'lucide-react';

const AboutPage = () => {
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCollege = async () => {
      try {
        setLoading(true);
        const res = await API.get('/college');
        setCollege(res.data.college);
      } catch (err) {
        console.error('Error fetching college info:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCollege();
  }, []);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          <div className="card card-college border-0 p-4 p-md-5 shadow-sm bg-white rounded-4">
            <div className="text-center mb-4">
              <img 
                src={college?.logo_url || 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=300&q=80'} 
                alt="College Logo" 
                className="rounded-4 mb-3 shadow-sm"
                style={{ width: '120px', height: '120px', objectFit: 'cover' }}
              />
              <h2 className="fw-bold brand-font text-dark mb-2">{college?.college_name || 'MVGR College of Engineering'}</h2>
              <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 fs-6 rounded-pill">
                Events & Student Collaboration Portal
              </span>
            </div>

            <div className="my-4 p-4 bg-light rounded-4 border">
              <h5 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                <Info size={20} className="text-primary" /> About Our Institution
              </h5>
              <p className="text-secondary mb-0" style={{ fontSize: '1rem', lineHeight: '1.7' }}>
                {college?.description}
              </p>
            </div>

            <div className="row g-4 mt-2">
              <div className="col-md-4">
                <div className="p-3 border rounded-3 text-center h-100 bg-white">
                  <div className="bg-success bg-opacity-10 text-success p-3 rounded-circle d-inline-flex mb-2">
                    <Building2 size={24} />
                  </div>
                  <h6 className="fw-bold mb-1">Central Platform</h6>
                  <p className="text-muted small mb-0">Discover events, workshops, hackathons, and sports activities in one place.</p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="p-3 border rounded-3 text-center h-100 bg-white">
                  <div className="bg-primary bg-opacity-10 text-primary p-3 rounded-circle d-inline-flex mb-2">
                    <CheckCircle size={24} />
                  </div>
                  <h6 className="fw-bold mb-1">Student Connect</h6>
                  <p className="text-muted small mb-0">Collaborate with peers to form teams for hackathons, projects, and sports.</p>
                </div>
              </div>

              <div className="col-md-4">
                <div className="p-3 border rounded-3 text-center h-100 bg-white">
                  <div className="bg-warning bg-opacity-10 text-warning p-3 rounded-circle d-inline-flex mb-2">
                    <Info size={24} />
                  </div>
                  <h6 className="fw-bold mb-1">Official Notices</h6>
                  <p className="text-muted small mb-0">Receive important highlighted college announcements directly.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
