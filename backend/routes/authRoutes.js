const express = require('express');
const router = express.Router();
const passport = require('../config/passport');
const jwt = require('jsonwebtoken');

// start Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// callback
router.get('/google/callback', passport.authenticate('google', { session: false, failureRedirect: '/login' }), (req, res) => {
  // req.user comes from the passport verify callback
  const payload = {
    userId: req.user.id,
    email: req.user.email,
    isAdmin: req.user.isAdmin || false
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });

  // redirect to frontend with token (use HASH to avoid server logs)
  const frontend = process.env.FRONTEND_URL || 'http://localhost:3000';
  const redirectUrl = `${frontend}/oauth-callback#token=${token}`;
  res.redirect(redirectUrl);
});

module.exports = router;

