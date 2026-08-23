const Post = require('../models/Post');

const getCalendarEvents = async (req, res) => {
  try {
    const { month, year } = req.query; // month: 1-12, year: e.g. 2026

    let startDate, endDate;

    if (month && year) {
      const m = parseInt(month) - 1;
      const y = parseInt(year);
      startDate = new Date(y, m, 1);
      endDate = new Date(y, m + 1, 0, 23, 59, 59);
    } else {
      // Default to current month
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }

    const posts = await Post.find({
      event_date: {
        $gte: startDate,
        $lte: endDate
      }
    }).sort({ event_date: 1 });

    return res.json({
      month: month || new Date().getMonth() + 1,
      year: year || new Date().getFullYear(),
      events: posts
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error fetching calendar events', error: error.message });
  }
};

module.exports = {
  getCalendarEvents
};
