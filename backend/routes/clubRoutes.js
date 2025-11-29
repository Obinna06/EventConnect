const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');

// GET /api/clubs/admin
// returns { clubs: [ { _id, name } ] } for clubs the user administers/owns
router.get('/admin', clubController.adminClubs);

module.exports = router;