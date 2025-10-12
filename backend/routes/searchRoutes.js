const express = require('express');
const router = express.Router();
const searrchController = require('../controllers/searchController');

/**
 * Search Router
 * Handles all search and filter operations for events
 */

//GET /api/search - Search events with query parameeters
router.get('/', searrchController.searchEvents);

//GET /api/search/tags - Get all available tags
router.get('/tags', searchController.getAllTags);

//GET /api/search/clubs - Get all clubs
router.get('/clubs', searchController.getAllClubs);

//POST /api/search/advanced - Advanced filtering with request body
router.post('/advanced', searchController.advancedSearch);

module.exports = router;