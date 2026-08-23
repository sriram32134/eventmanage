import React, { useState, useEffect, useContext } from 'react';
import API from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import StudentPostCard from '../components/cards/StudentPostCard';
import CreateStudentPostModal from '../components/modals/CreateStudentPostModal';
import { FileText, Plus, AlertCircle } from 'lucide-react';

const MyPostsPage = () => {
  const { user } = useContext(AuthContext);
  const [myPosts, setMyPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchMyPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get('/student-posts/my-posts');
      setMyPosts(res.data.posts || []);
    } catch (err) {
      console.error('Error fetching my posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  const handlePostCreated = (newPost) => {
    setMyPosts(prev => [newPost, ...prev]);
  };

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
            <FileText className="text-primary" size={26} /> My Collaboration Posts
          </h3>
          <p className="text-muted small mb-0">View your active, expired, and moderated collaboration posts</p>
        </div>

        <button 
          onClick={() => setShowCreateModal(true)}
          className="btn btn-brand d-inline-flex align-items-center gap-2 mt-3 mt-md-0 fw-semibold"
        >
          <Plus size={18} /> New Post
        </button>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : myPosts.length === 0 ? (
        <div className="bg-white p-5 text-center rounded-4 border text-muted">
          <FileText size={40} className="opacity-25 mb-2" />
          <h6 className="fw-bold mb-1">You haven't created any collaboration posts yet</h6>
          <p className="small text-muted mb-3">Create a post to find teammates for your projects or sports.</p>
          <button onClick={() => setShowCreateModal(true)} className="btn btn-sm btn-brand">
            Create First Post
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {myPosts.map(post => (
            <div key={post._id} className="col-md-6 col-lg-4">
              <StudentPostCard 
                post={post} 
                isMyPost={true}
                isStudent={true} 
              />
            </div>
          ))}
        </div>
      )}

      <CreateStudentPostModal 
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={handlePostCreated}
      />
    </div>
  );
};

export default MyPostsPage;
