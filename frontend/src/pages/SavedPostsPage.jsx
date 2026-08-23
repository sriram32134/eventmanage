import React, { useState, useEffect } from 'react';
import API from '../api/axiosInstance';
import PostCard from '../components/cards/PostCard';
import StudentPostCard from '../components/cards/StudentPostCard';
import { Bookmark, Star } from 'lucide-react';

const SavedPostsPage = () => {
  const [savedItems, setSavedItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSavedPosts = async () => {
    try {
      setLoading(true);
      const res = await API.get('/saved-posts');
      setSavedItems(res.data.saved_posts || []);
    } catch (err) {
      console.error('Error fetching saved posts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedPosts();
  }, []);

  const handleUnsave = (postId) => {
    setSavedItems(prev => prev.filter(item => item.post._id !== postId));
  };

  return (
    <div className="container py-4">
      <div className="mb-4 pb-3 border-bottom">
        <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
          <Bookmark className="text-warning" size={26} /> Saved Items
        </h3>
        <p className="text-muted small mb-0">Your bookmarked events, hackathons, sessions, and collaboration posts</p>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : savedItems.length === 0 ? (
        <div className="bg-white p-5 text-center rounded-4 border text-muted">
          <Star size={40} className="opacity-25 mb-2" />
          <h6 className="fw-bold mb-1">No saved items yet</h6>
          <p className="small text-muted mb-0">Click the star button on any event or collaboration post to save it for quick access.</p>
        </div>
      ) : (
        <div className="row g-4">
          {savedItems.map(item => (
            <div key={item.saved_id} className="col-md-6 col-lg-4">
              {item.post_type === 'ADMIN_POST' ? (
                <PostCard 
                  post={item.post} 
                  isSavedInitial={true} 
                  onSaveToggle={handleUnsave}
                />
              ) : (
                <StudentPostCard 
                  post={item.post} 
                  isSavedInitial={true} 
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPostsPage;
