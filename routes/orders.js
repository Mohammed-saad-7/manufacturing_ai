const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrder,
  getStats,
  deleteOrder
} = require('../controllers/orderController');

router.get('/', getAllOrders);
router.get('/stats', getStats);
router.get('/:id', getOrder);
router.delete('/:id', deleteOrder);

module.exports = router;