const express = require('express');
const router = express.Router();
const passport = require('../config/passport');
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const authController = require('../controllers/authController');

// standard auth endpoints
router.post('/register', authController.register);
router.post('/login', authController.login);

// forgot / reset password
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// start Google OAuth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// callback
router.get(
  '/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: '/login' }),
  (req, res) => {
    const payload = {
      userId: req.user.id,
      email: req.user.email,
      isAdmin: req.user.isAdmin || false
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET.trim(), { expiresIn: '7d' });
    const frontend = process.env.FRONTEND_URL.trim();
    const redirectUrl = `${frontend}/oauth-callback#token=${encodeURIComponent(token)}`;

    return res.redirect(redirectUrl);
  }
);

// get current user
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader ? authHeader.split(' ')[1] : null;
    if (!token) return res.status(401).json({ error: 'No token' });

    const payload = jwt.verify(token, process.env.JWT_SECRET.trim());
    const user = await User.findById(payload.userId).select('-password -passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });

    return res.json({ user });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

module.exports = router;
