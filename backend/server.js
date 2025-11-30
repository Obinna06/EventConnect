require('dotenv').config();
const express = require('express');
const cors = require("cors"); 
const cookieParser = require('cookie-parser');
const session = require('express-session');
const passport = require('./config/passport'); // the file above
const connectDB = require('./config/db');
const app = express();

connectDB();

app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"], // this is where our frontend will be running
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const dataRoutes = require('./routes/dataRoutes');
const searchRoutes = require('./routes/searchRoutes'); //Added search routes
const clubRoutes = require('./routes/clubRoutes'); // new
const userRoutes = require('./routes/userRoutes'); // new

app.use('/api/auth', authRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/search', searchRoutes); //Using search routes
app.use('/api/clubs', clubRoutes); // mount club routes
app.use('/api/user', userRoutes); // mount user routes

//P2
// use PORT from .env (fallback to 5000)
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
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






