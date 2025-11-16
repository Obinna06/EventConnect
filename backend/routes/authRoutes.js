const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// this is just what i presume is wanted, feel free to change the routes or anything else
router.post('/login', authController.login);
router.post('/register', authController.register);

router.post('/register-debug', (req, res) => {
  console.log('HIT /api/auth/register-debug', req.body);
  return res.status(201).json({ ok: true, received: req.body });
});

router.get('/me', authController.me);

module.exports = router;

