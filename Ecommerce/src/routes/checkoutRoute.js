const express = require('express');
const router = express.Router();
const checkoutController = require('../controllers/checkoutController');
const requireLogin = require('../middlewares/requireLogin');

router.get('/checkout', requireLogin, checkoutController.process);

module.exports = router;
