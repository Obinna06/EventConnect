// backend/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('./config/passport');
const connectDB = require('./config/db');

const app = express();

connectDB();

/**
 * CORS SETUP
 * 
 */
app.use(
  cors({
    origin: (process.env.FRONTEND_URL && process.env.FRONTEND_URL.trim())
      || ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Origin', 'Accept'],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
  })
);

/**
 * 
 * This runs before routes and just terminates preflight requests.
 */
app.use((req, res, next) => {
  if (req.method !== 'OPTIONS') return next();
  const origin =
    (process.env.FRONTEND_URL && process.env.FRONTEND_URL.trim()) || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET,POST,PUT,DELETE,PATCH,OPTIONS'
  );
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type,Authorization,Origin,Accept'
  );
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  return res.sendStatus(204);
});

/**
 * Core middleware
 */
app.use(express.json());
app.use(cookieParser());
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === 'production' },
  })
);
app.use(passport.initialize());
app.use(passport.session());

<<<<<<< HEAD
/**
=======
app.use(require('cors')({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());

const Club = require("./models/club");

app.get("/api/clubs/admin/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const clubs = await Club.find({ admins: userId }).select("_id name");
    res.json(clubs);
  } catch (err) {
    console.error("Error fetching clubs for admin:", err);
    res.status(500).json({ error: "Server error" });
  }
});


// app.use((req,_res, next) => {
//   console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
//   next();
// });

// USER ROUGH SCHEMA (i made this with mongo in mind, but if we really want to use sql we can change it later)
// { userID: , email: 'example', password: 'example123', isAdmin: false, adminOf: [] , memberOf: [], favoritedEvents: []}

// EVENT ROUGH SCHEMA
// { eventID: , eventName: 'example', date: 'MM/DD/YYYY', startTime: "HH:MI:SS", endTime: "HH:MI:SS", RSVPNeeded: true,
// location: 'example location',description: 'example event', tags: ['tag1', 'tag2'], createdBy: userID, muLifeLink: 'example link'}

// the timestamp actually also includes the day in sql if we are using that, not sure the best way to deal with it, mabye pass in time as string ? 

// the arrays can be done as foreign keys in sql, i believe, so there will have to be a table for tags, groups, users, events etc.

// there are all just dummy api calls, feel free to remove them for your branch when you start passing in and out data
// For now, data should roughly look like this, feel free to message the groupchat if you think something should be altered


>>>>>>> AddEventFinal

 */
const authRoutes = require('./routes/authRoutes');
const dataRoutes = require('./routes/dataRoutes');
const searchRoutes = require('./routes/searchRoutes');
const clubRoutes = require('./routes/clubRoutes');
const userRoutes = require('./routes/userRoutes'); // 

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/clubs', clubRoutes); // 
app.use('/api/user', userRoutes);

<<<<<<< HEAD
/**
 * Server start
 
 */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

console.log(
  'BACKEND_URL=',
  (process.env.BACKEND_URL || '').trim(),
  ' FRONTEND_URL=',
  (process.env.FRONTEND_URL || '').trim()
);



=======
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));




>>>>>>> AddEventFinal
