require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('./config/passport'); // the file above
const connectDB = require('./config/db');



const app = express();

connectDB();

// basic runtime logs
console.log('BACKEND_URL=', (process.env.BACKEND_URL || '').trim(), ' FRONTEND_URL=', (process.env.FRONTEND_URL || '').trim());

app.use(cookieParser());
app.use(session({
   secret: (process.env.SESSION_SECRET || 'dev-session-secret'),
   resave: false,
   saveUninitialized: false,
   cookie: { secure: process.env.NODE_ENV === 'production' }
}));
app.use(passport.initialize());
app.use(passport.session());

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



const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

const dataRoutes = require('./routes/dataRoutes');
const searchRoutes = require('./routes/searchRoutes'); //Added search routes

app.use('/api/data', dataRoutes);
app.use('/api/search', searchRoutes); //Using search routes

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));




