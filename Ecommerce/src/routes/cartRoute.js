const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { validarIdProducto } = require('../utils/normalizador');
const requireLogin = require('../middlewares/requireLogin');

router.get('/cart', requireLogin, cartController.viewCart);
router.post('/cart/add/:id', requireLogin, validarIdProducto, cartController.add);
router.post('/cart/update', requireLogin, validarIdProducto, cartController.update);
router.post('/cart/clear', requireLogin, cartController.clear);

module.exports = router;