const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { validarIdProducto } = require('../utils/normalizador');

router.get('/products', productController.list);
router.get('/search', productController.search);
router.get('/products/:id', validarIdProducto, productController.detail);

module.exports = router;