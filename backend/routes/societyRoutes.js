const express = require("express");
const router = express.Router();
const { listSocieties } = require("../controllers/societyController");

router.get("/", listSocieties);

module.exports = router;
