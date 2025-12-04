// backend/routes/clubRoutes.js
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/auth');
const clubController = require('../controllers/clubController');

// ⭐ Fetch all users (super admin)
router.get('/users/all', requireAuth, clubController.getAllUsers);

// ⭐ Assign admin
router.post('/add-admin', requireAuth, clubController.addAdminToClub);

// ⭐ Remove admin
router.post('/remove-admin', requireAuth, clubController.removeAdminFromClub);

// ⭐ Fetch admins for this club
router.get('/:clubId/admins', requireAuth, clubController.getClubAdmins);

module.exports = router;
