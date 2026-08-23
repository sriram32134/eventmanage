import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import PostCard from '../components/cards/PostCard';
import { Filter, Calendar, Search } from 'lucide-react';

const CategoryPostsPage = () => {
  const { categoryName } = useParams();
  const { user } = useContext(AuthContext);

  const [posts, setPosts] = useState([]);
  const [dateFilter, setDateFilter] = useState('ALL'); // ALL, UPCOMING, PAST
  const [search, setSearch] = useState('');
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [loading, setLoading] = useState(true);

  const categoryTitles = {
    EVENT: 'College Events',
    HACKATHON: 'Hackathons & Competitions',
    SESSION: 'Sessions & Workshops',
    SPORTS: 'Sports Activities'
  };

  useEffect(() => {
    const fetchCategoryPosts = async () => {
      try {
        setLoading(true);
        let url = `/posts?category=${categoryName}`;
        if (dateFilter !== 'ALL') {
          url += `&status=${dateFilter}`;
        }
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
        console.error('Error fetching category posts:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryPosts();
  }, [categoryName, dateFilter, search, user]);

  return (
    <div className="container py-4">
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 pb-3 border-bottom">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1">
            {categoryTitles[categoryName] || categoryName}
          </h3>
          <p className="text-muted small mb-0">Browse through all college {categoryName.toLowerCase()}s</p>
        </div>

        {/* Filter options */}
        <div className="d-flex align-items-center gap-2 mt-3 mt-md-0">
          <div className="btn-group bg-white border p-1 rounded-3">
            <button 
              onClick={() => setDateFilter('ALL')} 
              className={`btn btn-sm ${dateFilter === 'ALL' ? 'btn-primary' : 'btn-light'} fw-semibold`}
            >
              All
            </button>
            <button 
              onClick={() => setDateFilter('UPCOMING')} 
              className={`btn btn-sm ${dateFilter === 'UPCOMING' ? 'btn-primary' : 'btn-light'} fw-semibold`}
            >
              Upcoming
            </button>
            <button 
              onClick={() => setDateFilter('PAST')} 
              className={`btn btn-sm ${dateFilter === 'PAST' ? 'btn-primary' : 'btn-light'} fw-semibold`}
            >
              Past
            </button>
          </div>
        </div>
      </div>

      {/* Filter Search */}
      <div className="mb-4">
        <div className="position-relative" style={{ maxWidth: '420px' }}>
          <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
          <input 
            type="text"
            className="form-control ps-5 bg-white border rounded-3"
            placeholder={`Search ${categoryName.toLowerCase()}s...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : posts.length === 0 ? (
        <div className="bg-white p-5 text-center rounded-4 border text-muted">
          No {categoryName.toLowerCase()}s found matching your criteria.
        </div>
      ) : (
        <div className="row g-4">
          {posts.map(post => (
            <div key={post._id} className="col-md-6 col-lg-4">
              <PostCard 
                post={post} 
                isSavedInitial={savedPostIds.includes(post._id)}
                isStudent={user?.role === 'STUDENT'} 
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryPostsPage;
