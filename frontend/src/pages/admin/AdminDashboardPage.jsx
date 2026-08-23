import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axiosInstance';
import { 
  Users, 
  FileText, 
  Award, 
  MessageSquare, 
  Plus, 
  Megaphone, 
  Calendar,
  ExternalLink,
  ShieldAlert,
  Eye
} from 'lucide-react';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState({
    studentsCount: 0,
    postsCount: 0,
    hackathonsCount: 0,
    studentPostsCount: 0
  });

  const [recentPosts, setRecentPosts] = useState([]);
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const [studentsRes, postsRes, studentPostsRes, annRes] = await Promise.all([
          API.get('/students'),
          API.get('/posts'),
          API.get('/student-posts/admin-all'),
          API.get('/announcements/admin-all')
        ]);

        const allPosts = postsRes.data.posts || [];
        const hackathons = allPosts.filter(p => p.category === 'HACKATHON');
        const activeStuPosts = (studentPostsRes.data.posts || []).filter(p => p.status === 'ACTIVE');

        setStats({
          studentsCount: studentsRes.data.count || 0,
          postsCount: allPosts.length,
          hackathonsCount: hackathons.length,
          studentPostsCount: activeStuPosts.length
        });

        setRecentPosts(allPosts.slice(0, 5));
        setRecentAnnouncements((annRes.data.announcements || []).slice(0, 5));
      } catch (err) {
        console.error('Error fetching admin dashboard metrics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="container py-4">
      {/* Dashboard Header */}
      <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1">Admin Control Center</h3>
          <p className="text-muted small mb-0">Overview of college activities, student counts, and moderation</p>
        </div>

        <div className="d-flex gap-2">
          <Link to="/admin/posts" className="btn btn-brand d-inline-flex align-items-center gap-1 btn-sm">
            <Plus size={16} /> New Post
          </Link>
          <Link to="/admin/announcements" className="btn btn-outline-primary d-inline-flex align-items-center gap-1 btn-sm">
            <Megaphone size={16} /> Announcement
          </Link>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="row g-4 mb-5">
        <div className="col-6 col-md-3">
          <div className="card card-college border-0 p-3 bg-white shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Students</span>
              <div className="bg-primary bg-opacity-10 text-primary p-2 rounded-circle">
                <Users size={20} />
              </div>
            </div>
            <h3 className="fw-bold text-dark mb-0">{loading ? '...' : stats.studentsCount}</h3>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Registered student accounts</span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card card-college border-0 p-3 bg-white shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Total Posts</span>
              <div className="bg-success bg-opacity-10 text-success p-2 rounded-circle">
                <FileText size={20} />
              </div>
            </div>
            <h3 className="fw-bold text-dark mb-0">{loading ? '...' : stats.postsCount}</h3>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Events, sessions & sports</span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card card-college border-0 p-3 bg-white shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Hackathons</span>
              <div className="bg-warning bg-opacity-10 text-warning p-2 rounded-circle">
                <Award size={20} />
              </div>
            </div>
            <h3 className="fw-bold text-dark mb-0">{loading ? '...' : stats.hackathonsCount}</h3>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Active hackathon events</span>
          </div>
        </div>

        <div className="col-6 col-md-3">
          <div className="card card-college border-0 p-3 bg-white shadow-sm">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="text-muted small fw-semibold">Active Student Posts</span>
              <div className="bg-info bg-opacity-10 text-info p-2 rounded-circle">
                <MessageSquare size={20} />
              </div>
            </div>
            <h3 className="fw-bold text-dark mb-0">{loading ? '...' : stats.studentPostsCount}</h3>
            <span className="text-muted" style={{ fontSize: '0.75rem' }}>Collaboration board items</span>
          </div>
        </div>
      </div>

      {/* Quick Tables Section */}
      <div className="row g-4">
        {/* Recent Admin Posts */}
        <div className="col-lg-7">
          <div className="card card-college border-0 p-4 shadow-sm bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold brand-font text-dark mb-0">Recent College Activities</h5>
              <Link to="/admin/posts" className="text-primary small text-decoration-none fw-semibold">Manage All</Link>
            </div>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : recentPosts.length === 0 ? (
              <p className="text-muted small py-3">No posts created yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle table-hover small">
                  <thead className="table-light">
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Event Date</th>
                      <th>Venue</th>
                      <th className="text-end">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPosts.map(p => (
                      <tr key={p._id}>
                        <td className="fw-semibold text-dark">{p.title}</td>
                        <td><span className="badge bg-primary bg-opacity-10 text-primary">{p.category}</span></td>
                        <td>{new Date(p.event_date).toLocaleDateString()}</td>
                        <td>{p.venue || 'N/A'}</td>
                        <td className="text-end">
                          <Link to={`/post/${p._id}`} target="_blank" className="btn btn-xs btn-outline-info p-1 px-2 d-inline-flex align-items-center gap-1" title="Show Details">
                            <Eye size={13} /> <span style={{ fontSize: '0.75rem' }}>Show Details</span>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="col-lg-5">
          <div className="card card-college border-0 p-4 shadow-sm bg-white h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold brand-font text-dark mb-0">Announcements</h5>
              <Link to="/admin/announcements" className="text-primary small text-decoration-none fw-semibold">View All</Link>
            </div>

            {loading ? (
              <div className="text-center py-4"><div className="spinner-border text-primary"></div></div>
            ) : recentAnnouncements.length === 0 ? (
              <p className="text-muted small py-3">No announcements posted yet.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {recentAnnouncements.map(ann => (
                  <div key={ann._id} className="p-2 border rounded-3 bg-light d-flex justify-content-between align-items-center">
                    <div>
                      <span className="fw-semibold text-dark d-block line-clamp-1" style={{ fontSize: '0.85rem' }}>{ann.title}</span>
                      <span className="text-muted" style={{ fontSize: '0.72rem' }}>{new Date(ann.created_at).toLocaleDateString()}</span>
                    </div>
                    {ann.is_highlighted && <span className="badge bg-warning text-dark">HIGHLIGHTED</span>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
