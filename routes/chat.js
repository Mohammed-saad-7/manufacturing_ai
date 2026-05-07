const express = require('express');
const router = express.Router();
const { processChat } = require('../controllers/chatController');
const { chatLimiter } = require('../middleware/rateLimiter');

router.post('/message', chatLimiter, processChat);

module.exports = router;