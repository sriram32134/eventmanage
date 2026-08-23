import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  Share2, 
  ExternalLink, 
  Youtube, 
  Check, 
  ArrowLeft,
  Link2
} from 'lucide-react';

const PostDetailPage = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);

  const [post, setPost] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/posts/${id}`);
        setPost(res.data.post);

        if (user && user.role === 'STUDENT') {
          const savedRes = await API.get('/saved-posts');
          const isItemSaved = (savedRes.data.saved_posts || []).some(s => s.post._id === id);
          setIsSaved(isItemSaved);
        }
      } catch (err) {
        console.error('Error fetching post detail:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, user]);

  const handleSaveToggle = async () => {
    if (!user || user.role !== 'STUDENT' || saveLoading) return;
    try {
      setSaveLoading(true);
      if (isSaved) {
        await API.delete(`/saved-posts/${id}`);
        setIsSaved(false);
      } else {
        await API.post('/saved-posts', {
          post_id: id,
          post_type: 'ADMIN_POST'
        });
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Error toggling save:', err);
    } finally {
      setSaveLoading(false);
    }
  };

  const handleShare = () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.subtitle || post.description,
        url: url
      }).catch((err) => console.log('Share canceled', err));
    } else {
      navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getEmbedYoutubeUrl = (url) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container py-5 text-center">
        <h4 className="fw-bold">Activity Not Found</h4>
        <Link to="/" className="btn btn-brand mt-3">Return Home</Link>
      </div>
    );
  }

  const embedUrl = getEmbedYoutubeUrl(post.youtube_url);

  return (
    <div className="container py-4">
      {/* Back button */}
      <Link to="/" className="btn btn-sm btn-light border mb-3 d-inline-flex align-items-center gap-1">
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div className="card card-college border-0 overflow-hidden shadow-sm p-0 mb-4">
        {/* Banner Image */}
        {post.image_url && (
          <div style={{ maxHeight: '420px', overflow: 'hidden' }} className="bg-dark position-relative">
            <img 
              src={post.image_url} 
              alt={post.title} 
              className="w-100 object-fit-cover opacity-90"
              style={{ maxHeight: '420px' }}
            />
            <span className="badge-category m-3 fs-6 p-2 px-3">{post.category}</span>
          </div>
        )}

        <div className="p-4 p-md-5">
          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-3">
            <div>
              <h2 className="fw-bold brand-font text-dark mb-1">{post.title}</h2>
              {post.subtitle && <h5 className="text-secondary fw-normal mb-2">{post.subtitle}</h5>}
            </div>

            {/* Action Buttons */}
            <div className="d-flex gap-2">
              {user?.role === 'STUDENT' && (
                <button 
                  onClick={handleSaveToggle} 
                  disabled={saveLoading}
                  className={`btn ${isSaved ? 'btn-warning text-dark' : 'btn-light border'} d-flex align-items-center gap-2 rounded-3 px-3`}
                >
                  <Star size={18} fill={isSaved ? '#000000' : 'none'} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              )}

              <button 
                onClick={handleShare} 
                className="btn btn-light border d-flex align-items-center gap-2 rounded-3 px-3"
              >
                {copied ? <Check size={18} className="text-success" /> : <Share2 size={18} />}
                <span>{copied ? 'Link Copied!' : 'Share'}</span>
              </button>
            </div>
          </div>

          {/* Logistics Box */}
          <div className="row g-3 bg-light p-3 rounded-4 mb-4 border">
            <div className="col-md-4 d-flex align-items-center gap-2">
              <div className="bg-primary bg-opacity-10 text-primary p-2 rounded-3">
                <Calendar size={20} />
              </div>
              <div>
                <span className="text-muted d-block small" style={{ fontSize: '0.78rem' }}>Date</span>
                <span className="fw-semibold text-dark small">{formatDate(post.event_date)}</span>
              </div>
            </div>

            <div className="col-md-4 d-flex align-items-center gap-2">
              <div className="bg-primary bg-opacity-10 text-primary p-2 rounded-3">
                <Clock size={20} />
              </div>
              <div>
                <span className="text-muted d-block small" style={{ fontSize: '0.78rem' }}>Timing</span>
                <span className="fw-semibold text-dark small">
                  {post.start_time || 'Full Day'} {post.end_time ? `– ${post.end_time}` : ''}
                </span>
              </div>
            </div>

            <div className="col-md-4 d-flex align-items-center gap-2">
              <div className="bg-primary bg-opacity-10 text-primary p-2 rounded-3">
                <MapPin size={20} />
              </div>
              <div>
                <span className="text-muted d-block small" style={{ fontSize: '0.78rem' }}>Venue</span>
                <span className="fw-semibold text-dark small">{post.venue || 'Campus Auditorium'}</span>
              </div>
            </div>
          </div>

          {/* External Registration Link */}
          {post.registration_url && (
            <div className="mb-4">
              <a 
                href={post.registration_url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn btn-brand btn-lg w-100 py-3 d-flex align-items-center justify-content-center gap-2 font-size-lg fw-bold shadow-sm"
              >
                <span>Register Here</span>
                <ExternalLink size={20} />
              </a>
              <div className="text-center text-muted small mt-1">
                * Clicking will open the official registration page / form.
              </div>
            </div>
          )}

          {/* Description */}
          <div className="mb-4">
            <h5 className="fw-bold brand-font text-dark mb-2">About This Activity</h5>
            <div className="text-secondary" style={{ fontSize: '1rem', lineHeight: '1.7', whitespace: 'pre-line' }}>
              {post.description}
            </div>
          </div>

          {/* YouTube Video Player Embed */}
          {embedUrl && (
            <div className="mb-4">
              <h5 className="fw-bold brand-font text-dark mb-2 d-flex align-items-center gap-2">
                <Youtube className="text-danger" size={22} /> Video Preview
              </h5>
              <div className="ratio ratio-16x9 rounded-4 overflow-hidden shadow-sm">
                <iframe 
                  src={embedUrl} 
                  title="YouTube video player" 
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Reference Links */}
          {post.reference_links && post.reference_links.length > 0 && (
            <div className="mb-3 pt-3 border-top">
              <h6 className="fw-bold text-dark mb-2 d-flex align-items-center gap-2">
                <Link2 size={18} className="text-primary" /> Reference & Official Links
              </h6>
              <div className="d-flex flex-wrap gap-2">
                {post.reference_links.map((link, idx) => (
                  <a 
                    key={idx} 
                    href={link.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-sm btn-light border d-inline-flex align-items-center gap-1 rounded-3"
                  >
                    <span>{link.label || 'Reference Link'}</span>
                    <ExternalLink size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PostDetailPage;
