import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import AnnouncementCard from '../components/cards/AnnouncementCard';
import PostCard from '../components/cards/PostCard';
import StudentPostCard from '../components/cards/StudentPostCard';
import { 
  Search, 
  Sparkles, 
  Award, 
  BookOpen, 
  Trophy, 
  Users, 
  ArrowRight
} from 'lucide-react';

const HomePage = () => {
  const { user } = useContext(AuthContext);
  const [highlightedAnnouncement, setHighlightedAnnouncement] = useState(null);
  const [upcomingPosts, setUpcomingPosts] = useState([]);
  const [studentPosts, setStudentPosts] = useState([]);
  const [savedPostIds, setSavedPostIds] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);

        // Fetch highlighted announcements
        const annRes = await API.get('/announcements?highlighted_only=true');
        if (annRes.data.announcements && annRes.data.announcements.length > 0) {
          setHighlightedAnnouncement(annRes.data.announcements[0]);
        }

        // Fetch upcoming posts
        const postRes = await API.get('/posts?status=UPCOMING&limit=6');
        setUpcomingPosts(postRes.data.posts || []);

        // Fetch student connect posts
        const stuPostRes = await API.get('/student-posts');
        setStudentPosts((stuPostRes.data.posts || []).slice(0, 3));

        // Fetch user saved posts
        if (user && user.role === 'STUDENT') {
          const savedRes = await API.get('/saved-posts');
          const savedIds = (savedRes.data.saved_posts || []).map(s => s.post._id);
          setSavedPostIds(savedIds);
        }
      } catch (err) {
        console.error('Error loading home page content:', err);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, [user]);

  // Handle Search Input
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await API.get(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
        setSearchResults(res.data);
      } catch (err) {
        console.error('Error during search:', err);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="container py-4">
      {/* College Welcome Header */}
      <div className="bg-white p-3 p-md-4 rounded-3 shadow-xs border mb-4">
        <div className="row align-items-center">
          <div className="col-lg-8">
            <h3 className="fw-bold brand-font text-dark mb-1">
              Welcome back, {user?.name || 'Student'} 👋
            </h3>
            <p className="text-secondary mb-0 small">
              Discover official college announcements, upcoming events, workshops, hackathons, and connect with fellow students.
            </p>
          </div>
          <div className="col-lg-4 text-lg-end mt-3 mt-lg-0">
            <Link to="/connect" className="btn btn-brand d-inline-flex align-items-center gap-2">
              <Users size={16} /> Connect with Students
            </Link>
          </div>
        </div>
      </div>

      {/* Highlighted Announcement (If Any) */}
      {highlightedAnnouncement && (
        <AnnouncementCard 
          announcement={highlightedAnnouncement} 
          isHighlightedBanner={true} 
        />
      )}

      {/* Global Search Bar */}
      <div className="card border-0 shadow-xs rounded-3 p-3 mb-4 bg-white">
        <div className="position-relative">
          <Search className="position-absolute top-50 start-0 translate-middle-y ms-3 text-muted" size={18} />
          <input 
            type="text"
            className="form-control ps-5 border-0 bg-light rounded-3"
            placeholder="Search events, hackathons, workshops, collaboration posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ fontSize: '0.9rem' }}
          />
          {searchLoading && (
            <div className="spinner-border spinner-border-sm text-primary position-absolute top-50 end-0 translate-middle-y me-3"></div>
          )}
        </div>

        {/* Search Results Display */}
        {searchResults && (
          <div className="mt-3 border-top pt-3">
            <h6 className="fw-bold text-muted small text-uppercase mb-3">Search Results for "{searchResults.query}"</h6>
            
            {searchResults.posts.length === 0 && searchResults.student_posts.length === 0 && searchResults.announcements.length === 0 ? (
              <p className="text-muted small mb-0">No matching activities or posts found.</p>
            ) : (
              <div className="row g-3">
                {searchResults.posts.map(post => (
                  <div key={post._id} className="col-md-6 col-lg-4">
                    <PostCard post={post} isSavedInitial={savedPostIds.includes(post._id)} />
                  </div>
                ))}
                {searchResults.student_posts.map(stuPost => (
                  <div key={stuPost._id} className="col-md-6 col-lg-4">
                    <StudentPostCard post={stuPost} isSavedInitial={savedPostIds.includes(stuPost._id)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Category Quick Filter Cards */}
      <div className="mb-4">
        <h5 className="fw-bold text-dark brand-font mb-3">Explore Categories</h5>
        <div className="row g-3">
          <div className="col-6 col-md-3">
            <Link to="/category/EVENT" className="card border-0 shadow-xs p-3 text-center rounded-3 text-decoration-none bg-white text-dark h-100">
              <div className="bg-primary bg-opacity-10 text-primary rounded-circle p-2 d-inline-flex mx-auto mb-2">
                <Sparkles size={20} />
              </div>
              <h6 className="fw-bold mb-0 small">College Events</h6>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>Seminars & Festivals</span>
            </Link>
          </div>

          <div className="col-6 col-md-3">
            <Link to="/category/HACKATHON" className="card border-0 shadow-xs p-3 text-center rounded-3 text-decoration-none bg-white text-dark h-100">
              <div className="bg-success bg-opacity-10 text-success rounded-circle p-2 d-inline-flex mx-auto mb-2">
                <Award size={20} />
              </div>
              <h6 className="fw-bold mb-0 small">Hackathons</h6>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>Coding & Innovation</span>
            </Link>
          </div>

          <div className="col-6 col-md-3">
            <Link to="/category/SESSION" className="card border-0 shadow-xs p-3 text-center rounded-3 text-decoration-none bg-white text-dark h-100">
              <div className="bg-warning bg-opacity-10 text-warning rounded-circle p-2 d-inline-flex mx-auto mb-2">
                <BookOpen size={20} />
              </div>
              <h6 className="fw-bold mb-0 small">Sessions & Workshops</h6>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>Skill Building</span>
            </Link>
          </div>

          <div className="col-6 col-md-3">
            <Link to="/category/SPORTS" className="card border-0 shadow-xs p-3 text-center rounded-3 text-decoration-none bg-white text-dark h-100">
              <div className="bg-danger bg-opacity-10 text-danger rounded-circle p-2 d-inline-flex mx-auto mb-2">
                <Trophy size={20} />
              </div>
              <h6 className="fw-bold mb-0 small">Sports Activities</h6>
              <span className="text-muted" style={{ fontSize: '0.72rem' }}>Matches & Games</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Upcoming Events Section */}
      <div className="mb-5">
        <div className="mb-3">
          <h5 className="fw-bold text-dark brand-font mb-0">Upcoming College Activities</h5>
          <p className="text-muted small mb-0">Don't miss upcoming events, workshops and competitions</p>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status"></div>
          </div>
        ) : upcomingPosts.length === 0 ? (
          <div className="bg-white p-4 text-center rounded-3 border text-muted">
            No upcoming events posted right now. Check back soon!
          </div>
        ) : (
          <div className="row g-3">
            {upcomingPosts.map(post => (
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

      {/* Student Connect Collaboration Teaser */}
      <div className="mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold text-dark brand-font mb-0">Student Collaboration Board</h5>
            <p className="text-muted small mb-0">Find teammates for projects, hackathons, sports & cultural teams</p>
          </div>
          <Link to="/connect" className="btn btn-sm btn-link text-primary fw-semibold p-0 text-decoration-none d-flex align-items-center gap-1">
            View All Board Posts <ArrowRight size={14} />
          </Link>
        </div>

        <div className="row g-3">
          {studentPosts.map(post => (
            <div key={post._id} className="col-md-6 col-lg-4">
              <StudentPostCard 
                post={post} 
                isSavedInitial={savedPostIds.includes(post._id)} 
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
