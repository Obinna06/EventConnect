const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/user');
const jwt = require('jsonwebtoken');

const clientID = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const callbackURL = `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/auth/google/callback`;

if (!clientID || !clientSecret) {
  console.warn('Google OAuth not configured: set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable Google login.');
} else {
  passport.use(new GoogleStrategy({
    clientID,
    clientSecret,
    callbackURL
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      let user = await User.findOne({ email });
      if (!user) {
        user = await User.create({
          email,
          displayName: profile.displayName,
          photoURL: profile.photos?.[0]?.value,
          password: '' // placeholder since local login requires a password field
        });
      }
      done(null, { id: user._id, email: user.email, displayName: user.displayName, isAdmin: user.isAdmin });
    } catch (err) {
      done(err);
    }
  }));
}

// passport serialize/deserialize (safe to keep even if strategy not added)
passport.serializeUser((user, done) => done(null, user && user.id ? user.id : user));
passport.deserializeUser((id, done) => { done(null, id); });

module.exports = passport;