const express = require('express');
const router = express.Router();
const multer = require('multer'); 
const dataController = require('../controllers/dataController');

const upload = multer({ storage: multer.memoryStorage() });

router.post('/presign', upload.single('file'), dataController.generatePresignUrl); // Add upload.single('file')


// use this for now, and later for debugging purpouses etc
router.get('/', dataController.getAllData);

// :ID IN API CALL (THIS IS ACTUALLY BAD PRACTICE BUT WE CAN CHANGE LATER)
// use this to get a specific item according to id, probably gonna want this for the "clicking in title" feature
router.get('/:id', dataController.getDataById);

// PUT (update) an event by ID
router.put('/:id', dataController.updateData);

// POST add an item
router.post('/', dataController.createData);


module.exports = router;