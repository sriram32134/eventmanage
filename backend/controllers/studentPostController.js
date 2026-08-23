const StudentPost = require('../models/StudentPost');
const Moderation = require('../models/Moderation');
const Notification = require('../models/Notification');

// Create student post (Student)
const createStudentPost = async (req, res) => {
  try {
    const { title, requirement_type, image_url, reason, description, contact_information, expiry_date } = req.body;

    if (!title || !requirement_type || !description || !contact_information) {
      return res.status(400).json({ message: 'Title, Requirement Type, Description, and Contact Info are required' });
    }

    const post = await StudentPost.create({
      student_id: req.user._id,
      title: title.trim(),
      requirement_type,
      image_url: image_url || '',
      reason: reason ? reason.trim() : '',
      description: description.trim(),
      contact_information: contact_information.trim(),
      expiry_date: expiry_date || null,
      status: 'ACTIVE'
    });

    const populatedPost = await StudentPost.findById(post._id).populate('student_id', 'name student_id department year');

    return res.status(201).json({ message: 'Collaboration post created successfully', post: populatedPost });
  } catch (error) {
    return res.status(500).json({ message: 'Error creating student post', error: error.message });
  }
};

// Get all active collaboration posts for Student Connect feed
const getStudentPosts = async (req, res) => {
  try {
    const { requirement_type, search } = req.query;
    const now = new Date();

    let query = {
      status: 'ACTIVE',
      $or: [
        { expiry_date: null },
        { expiry_date: { $gt: now } }
      ]
    };

    if (requirement_type && requirement_type !== 'All') {
      query.requirement_type = requirement_type;
    }

    if (search) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$and = [
        {
          $or: [
            { title: searchRegex },
            { description: searchRegex },
            { reason: searchRegex }
          ]
        }
      ];
    }

    const posts = await StudentPost.find(query)
      .populate('student_id', 'name student_id department year section')
      .sort({ created_at: -1 });

    return res.json({ posts, count: posts.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching student posts', error: error.message });
  }
};

// Get logged-in student's posts (Active, Expired, Removed with Admin Reason)
const getMyStudentPosts = async (req, res) => {
  try {
    const posts = await StudentPost.find({ student_id: req.user._id })
      .sort({ created_at: -1 })
      .lean();

    const now = new Date();

    // Map through posts and update status if expired, or attach moderation reason if removed
    const postsWithDetails = await Promise.all(posts.map(async (post) => {
      // Auto mark expired if past expiry_date
      if (post.status === 'ACTIVE' && post.expiry_date && new Date(post.expiry_date) <= now) {
        post.status = 'EXPIRED';
        await StudentPost.findByIdAndUpdate(post._id, { status: 'EXPIRED' });
      }

      if (post.status === 'REMOVED') {
        const moderationRecord = await Moderation.findOne({ student_post_id: post._id });
        if (moderationRecord) {
          post.removal_reason = moderationRecord.reason;
          post.removed_at = moderationRecord.removed_at;
        }
      }
      return post;
    }));

    return res.json({ posts: postsWithDetails, count: postsWithDetails.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching your posts', error: error.message });
  }
};

// Get all student posts for Admin (including active, removed, expired)
const getAllStudentPostsForAdmin = async (req, res) => {
  try {
    const posts = await StudentPost.find()
      .populate('student_id', 'name student_id email department year section')
      .sort({ created_at: -1 })
      .lean();

    const postsWithDetails = await Promise.all(posts.map(async (post) => {
      if (post.status === 'REMOVED') {
        const moderationRecord = await Moderation.findOne({ student_post_id: post._id });
        if (moderationRecord) {
          post.removal_reason = moderationRecord.reason;
          post.removed_at = moderationRecord.removed_at;
        }
      }
      return post;
    }));

    return res.json({ posts: postsWithDetails, count: postsWithDetails.length });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching student posts for admin', error: error.message });
  }
};

// Admin removes student post with reason
const deleteStudentPostByAdmin = async (req, res) => {
  try {
    const { reason } = req.body;
    const postId = req.params.id;

    if (!reason || !reason.trim()) {
      return res.status(400).json({ message: 'A removal reason must be provided by Admin' });
    }

    const post = await StudentPost.findById(postId);
    if (!post) {
      return res.status(404).json({ message: 'Student post not found' });
    }

    post.status = 'REMOVED';
    await post.save();

    // Create Moderation Record
    await Moderation.create({
      student_post_id: post._id,
      admin_id: req.user._id,
      reason: reason.trim()
    });

    // Notify Student
    await Notification.create({
      user_id: post.student_id,
      type: 'POST_REMOVED',
      title: '⚠️ Post Removed',
      message: `Your collaboration post "${post.title}" was removed by an admin. Reason: ${reason.trim()}`,
      reference_type: 'STUDENT_POST',
      reference_id: post._id.toString()
    });

    return res.json({ message: 'Student post removed and reason recorded successfully', post });
  } catch (error) {
    return res.status(500).json({ message: 'Error removing student post', error: error.message });
  }
};

module.exports = {
  createStudentPost,
  getStudentPosts,
  getMyStudentPosts,
  getAllStudentPostsForAdmin,
  deleteStudentPostByAdmin
};
