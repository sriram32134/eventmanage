const Post = require('../models/Post');
const Notification = require('../models/Notification');

// Create post (Admin)
const createPost = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      category,
      image_url,
      description,
      event_date,
      start_time,
      end_time,
      venue,
      youtube_url,
      reference_links,
      registration_url
    } = req.body;

    if (!title || !category || !description || !event_date) {
      return res.status(400).json({ message: 'Title, Category, Description, and Event Date are required' });
    }

    const post = await Post.create({
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      category,
      image_url: image_url || '',
      description,
      event_date,
      start_time: start_time || '',
      end_time: end_time || '',
      venue: venue ? venue.trim() : '',
      youtube_url: youtube_url ? youtube_url.trim() : '',
      reference_links: Array.isArray(reference_links) ? reference_links : [],
      registration_url: registration_url ? registration_url.trim() : '',
      created_by: req.user._id
    });

    // Create Notification for Students
    await Notification.create({
      type: 'NEW_EVENT',
      title: `🆕 New ${category.charAt(0) + category.slice(1).toLowerCase()}`,
      message: `"${post.title}" has been scheduled for ${new Date(event_date).toLocaleDateString()}.`,
      reference_type: 'POST',
      reference_id: post._id.toString()
    });

    return res.status(201).json({ message: 'Post created successfully', post });
  } catch (error) {
    return res.status(500).json({ message: 'Error creating post', error: error.message });
  }
};

// Get posts with filtering (Category, Date/Status, Search)
const getPosts = async (req, res) => {
  try {
    const { category, status, search, limit } = req.query;

    let query = {};

    if (category && ['EVENT', 'HACKATHON', 'SESSION', 'SPORTS'].includes(category.toUpperCase())) {
      query.category = category.toUpperCase();
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { subtitle: searchRegex },
        { description: searchRegex },
        { venue: searchRegex }
      ];
    }

    const now = new Date();
    if (status === 'UPCOMING') {
      query.event_date = { $gte: now };
    } else if (status === 'PAST') {
      query.event_date = { $lt: now };
    }

    let postsQuery = Post.find(query).sort({ event_date: 1, created_at: -1 });

    if (limit) {
      postsQuery = postsQuery.limit(parseInt(limit));
    }

    const posts = await postsQuery;

    return res.json({ posts, count: posts.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching posts', error: error.message });
  }
};

// Get post by ID
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    return res.json({ post });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching post details', error: error.message });
  }
};

// Update post (Admin)
const updatePost = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      category,
      image_url,
      description,
      event_date,
      start_time,
      end_time,
      venue,
      youtube_url,
      reference_links,
      registration_url
    } = req.body;

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (title) post.title = title.trim();
    if (subtitle !== undefined) post.subtitle = subtitle.trim();
    if (category) post.category = category;
    if (image_url !== undefined) post.image_url = image_url;
    if (description) post.description = description;
    if (event_date) post.event_date = event_date;
    if (start_time !== undefined) post.start_time = start_time;
    if (end_time !== undefined) post.end_time = end_time;
    if (venue !== undefined) post.venue = venue.trim();
    if (youtube_url !== undefined) post.youtube_url = youtube_url.trim();
    if (reference_links !== undefined) post.reference_links = reference_links;
    if (registration_url !== undefined) post.registration_url = registration_url.trim();

    await post.save();

    // Create Notification for Update
    await Notification.create({
      type: 'UPDATED_EVENT',
      title: `🔄 ${post.category} Updated`,
      message: `"${post.title}" details have been updated.`,
      reference_type: 'POST',
      reference_id: post._id.toString()
    });

    return res.json({ message: 'Post updated successfully', post });
  } catch (error) {
    return res.status(500).json({ message: 'Error updating post', error: error.message });
  }
};

// Delete post (Admin)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findByIdAndDelete(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    return res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting post', error: error.message });
  }
};

module.exports = {
  createPost,
  getPosts,
  getPostById,
  updatePost,
  deletePost
};
