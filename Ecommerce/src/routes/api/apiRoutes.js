const express = require('express');
const router = express.Router();

const productsApiController = require('../../controllers/api/productsApiController');
const categoriesApiController = require('../../controllers/api/categoriesApiController');
const statsApiController = require('../../controllers/api/statsApiController');

// RUTAS DE PRODUCTOS

router.get('/products', productsApiController.getAll);
router.get('/products/:id', productsApiController.getById);
router.post('/products', productsApiController.create);
router.put('/products/:id', productsApiController.update);
router.delete('/products/:id', productsApiController.remove);

// RUTAS DE CATEGORÍAS

router.get('/categories', categoriesApiController.getAll);
router.get('/categories/:id', categoriesApiController.getById);
router.post('/categories', categoriesApiController.create);
router.put('/categories/:id', categoriesApiController.update);
router.delete('/categories/:id', categoriesApiController.remove);
// RUTA DE ESTADÍSTICAS
router.get('/stats', statsApiController.getStats);

module.exports = router;