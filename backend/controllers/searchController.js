const Post = require('../models/Post');
const StudentPost = require('../models/StudentPost');
const Announcement = require('../models/Announcement');

const searchAll = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.json({ posts: [], student_posts: [], announcements: [] });
    }

    const regex = new RegExp(q.trim(), 'i');

    const [posts, studentPosts, announcements] = await Promise.all([
      Post.find({
        $or: [
          { title: regex },
          { subtitle: regex },
          { description: regex },
          { venue: regex },
          { category: regex }
        ]
      }).sort({ event_date: 1 }).limit(10),

      StudentPost.find({
        status: 'ACTIVE',
        $or: [
          { title: regex },
          { description: regex },
          { requirement_type: regex },
          { reason: regex }
        ]
      }).populate('student_id', 'name student_id department year').sort({ created_at: -1 }).limit(10),

      Announcement.find({
        status: 'ACTIVE',
        $or: [
          { title: regex },
          { description: regex }
        ]
      }).sort({ created_at: -1 }).limit(10)
    ]);

    return res.json({
      query: q.trim(),
      posts,
      student_posts: studentPosts,
      announcements
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error performing global search', error: error.message });
  }
};

module.exports = {
  searchAll
};
