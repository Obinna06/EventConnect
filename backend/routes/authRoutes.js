const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// this is just what i presume is wanted, feel free to change the routes or anything else
router.post('/login', authController.login);
router.post('/register', authController.register);

module.exports = router;