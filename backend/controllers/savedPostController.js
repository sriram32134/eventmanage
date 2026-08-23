const SavedPost = require('../models/SavedPost');
const Post = require('../models/Post');
const StudentPost = require('../models/StudentPost');

// Save a post
const savePost = async (req, res) => {
  try {
    const { post_id, post_type } = req.body;
    const userId = req.user._id;

    if (!post_id || !post_type || !['ADMIN_POST', 'STUDENT_POST'].includes(post_type)) {
      return res.status(400).json({ message: 'Valid post_id and post_type (ADMIN_POST or STUDENT_POST) are required' });
    }

    const existing = await SavedPost.findOne({ user_id: userId, post_id });
    if (existing) {
      return res.status(400).json({ message: 'Post already saved' });
    }

    const savedItem = await SavedPost.create({
      user_id: userId,
      post_id,
      post_type
    });

    return res.status(201).json({ message: 'Post saved successfully', savedItem });
  } catch (error) {
    return res.status(500).json({ message: 'Error saving post', error: error.message });
  }
};

// Unsave a post by post_id
const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user._id;

    await SavedPost.findOneAndDelete({ user_id: userId, post_id: postId });

    return res.json({ message: 'Post removed from saved list' });
  } catch (error) {
    return res.status(500).json({ message: 'Error removing saved post', error: error.message });
  }
};

// Get all saved posts for current user
const getSavedPosts = async (req, res) => {
  try {
    const userId = req.user._id;

    const savedRecords = await SavedPost.find({ user_id: userId }).sort({ saved_at: -1 });

    const populatedList = await Promise.all(savedRecords.map(async (record) => {
      let postDetail = null;
      if (record.post_type === 'ADMIN_POST') {
        postDetail = await Post.findById(record.post_id);
      } else if (record.post_type === 'STUDENT_POST') {
        postDetail = await StudentPost.findById(record.post_id).populate('student_id', 'name student_id department year');
      }

      if (!postDetail) return null; // Post was deleted

      return {
        saved_id: record._id,
        saved_at: record.saved_at,
        post_type: record.post_type,
        post: postDetail
      };
    }));

    // Filter out deleted posts
    const validSavedPosts = populatedList.filter(item => item !== null);

    return res.json({ saved_posts: validSavedPosts, count: validSavedPosts.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching saved posts', error: error.message });
  }
};

module.exports = {
  savePost,
  unsavePost,
  getSavedPosts
};
