const express = require('express');
const { createApplication } = require('../controllers/jobController');
const router = express.Router();
router.post('/applications', createApplication);
module.exports = router;
