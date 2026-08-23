import React, { useState, useEffect, useContext } from 'react';
import API from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import StudentPostCard from '../components/cards/StudentPostCard';
import CreateStudentPostModal from '../components/modals/CreateStudentPostModal';
import { Users, Plus, Filter, Search } from 'lucide-react';

const ConnectPage = () => {
  const { user } = useContext(AuthContext);

  const [posts, setPosts] = useState([]);
  const [requirementFilter, setRequirementFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);

  const filterOptions = ['All', 'Project Team', 'Hackathon', 'Sports', 'Cultural', 'Other'];

  const fetchStudentPosts = async () => {
    try {
      setLoading(true);
      let url = `/student-posts?requirement_type=${requirementFilter}`;
      if (search.trim()) {
        url += `&search=${encodeURIComponent(search.trim())}`;
      }

      const res = await API.get(url);
      setPosts(res.data.posts || []);

      if (user && user.role === 'STUDENT') {
        const savedRes = await API.get('/saved-posts');
        const savedIds = (savedRes.data.saved_posts || []).map(s => s.post._id);
        setSavedPostIds(savedIds);
      }
    } catch (err) {
      console.error('Error fetching student collaboration posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudentPosts();
  }, [requirementFilter, search, user]);

  const handlePostCreated = (newPost) => {
    setPosts(prev => [newPost, ...prev]);
  };

  return (
    <div className="container py-4">
      {/* Header & Create Action */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
            <Users className="text-primary" size={26} /> Connect with Students
          </h3>
          <p className="text-muted small mb-0">
            A dedicated collaboration board for forming project teams, hackathon groups, sports teams, and cultural squads.
          </p>
        </div>

        {user?.role === 'STUDENT' && (
          <button 
            onClick={() => setShowCreateModal(true)}
            className="btn btn-brand d-inline-flex align-items-center gap-2 mt-3 mt-md-0 fw-semibold"
          >
            <Plus size={18} /> Create Collaboration Post
          </button>
        )}
      </div>

      {/* Requirement Type Pills & Search */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex flex-wrap gap-2">
          {filterOptions.map(opt => (
            <button
              key={opt}
              onClick={() => setRequirementFilter(opt)}
              className={`category-pill ${requirementFilter === opt ? 'active' : ''}`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="position-relative" style={{ minWidth: '260px' }}>
          <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={16} />
          <input 
            type="text" 
            className="form-control form-control-sm ps-5 bg-white border rounded-3"
            placeholder="Search board posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Collaboration Board Feed */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white p-5 text-center rounded-4 border text-muted">
          <Users size={40} className="opacity-25 mb-2" />
          <h6 className="fw-bold mb-1">No active student collaboration posts</h6>
          <p className="small text-muted mb-3">Be the first to post a team request!</p>
          {user?.role === 'STUDENT' && (
            <button onClick={() => setShowCreateModal(true)} className="btn btn-sm btn-brand">
              Post Request
            </button>
          )}
        </div>
      ) : (
        <div className="row g-4">
          {posts.map(post => (
            <div key={post._id} className="col-md-6 col-lg-4">
              <StudentPostCard 
                post={post} 
                isSavedInitial={savedPostIds.includes(post._id)}
                isStudent={user?.role === 'STUDENT'} 
              />
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <CreateStudentPostModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={handlePostCreated}
      />
    </div>
  );
};

export default ConnectPage;
