const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { validarIdProducto } = require('../utils/normalizador');

router.get('/cart', cartController.viewCart);
router.post('/cart/add/:id', validarIdProducto, cartController.add);
router.post('/cart/update', validarIdProducto, cartController.update);
router.post('/cart/clear', cartController.clear);

module.exports = router;