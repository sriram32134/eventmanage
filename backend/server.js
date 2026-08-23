const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const seedInitialData = require('./utils/seedAdmin');

// Load environment variables


const app = express();

// Middlewares
const allowedOrigins = [
  'http://localhost:3000',
  'https://eventmanage-wheat.vercel.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));


app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/students', require('./routes/studentRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/student-posts', require('./routes/studentPostRoutes'));
app.use('/api/announcements', require('./routes/announcementRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/saved-posts', require('./routes/savedPostRoutes'));
app.use('/api/college', require('./routes/collegeRoutes'));
app.use('/api/search', require('./routes/searchRoutes'));
app.use('/api/calendar', require('./routes/calendarRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'College Events & Student Connect API running' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB Database, seed initial data, and start server
const startServer = async () => {
  try {
    await connectDB();
    await seedInitialData();

    app.listen(PORT,'0.0.0.0',() => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Error during server startup:', error);
    process.exit(1);
  }
};

startServer();
