// backend/routes/dataRoutes.js
const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');
const requireAuth = require('../middleware/auth');

// public: list all events
router.get('/', dataController.getAllData);

// public: get a specific event
router.get('/:id', dataController.getDataById);

// protected: create event (admin + in adminOf)
router.post('/', requireAuth, dataController.createData);

// protected: update an event by ID (admin + adminOf)
router.put('/:id', requireAuth, dataController.updateData);

module.exports = router;
