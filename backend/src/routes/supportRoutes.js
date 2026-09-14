const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { createTicket, myTickets } = require('../controllers/supportController');
const router = express.Router();
router.use(protect);
router.post('/tickets', createTicket);
router.get('/tickets/mine', myTickets);
module.exports = router;
