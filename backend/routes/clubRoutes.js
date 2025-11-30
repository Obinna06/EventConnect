const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');

// GET /api/clubs/admin
// returns { clubs: [ { _id, name } ] } for clubs the user administers/owns
router.get('/admin', clubController.adminClubs);

// POST /api/clubs/:id/join
// joins the user to the club
router.post('/:id/join', clubController.joinClub);

// POST /api/clubs/:id/leave
// leaves the club (remove from user's memberOf array)
router.post('/:id/leave', clubController.leaveClub);

module.exports = router;

