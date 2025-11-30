const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const requireAuth = require('../middleware/auth');

router.patch('/favorites', requireAuth, userController.updateFavorites);

module.exports = router;