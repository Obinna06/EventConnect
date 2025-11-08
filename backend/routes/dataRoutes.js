const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');

// use this for now, and later for debugging purpouses etc
router.get('/', dataController.getAllData);

// use this to get a specific item according to id, probably gonna want this for the "clicking in title" feature
router.get('/:id', dataController.getDataById);

// PUT (update) an event by ID
router.put('/:id', dataController.updateData);

// POST to generate a presigned URL for S3 uploads
router.post('/presign', dataController.generatePresignUrl);

module.exports = router;