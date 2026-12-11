const express = require('express');
const router = express.Router();

const productsApiController = require('../../controllers/api/productsApiController');
const categoriesApiController = require('../../controllers/api/categoriesApiController');
const statsApiController = require('../../controllers/api/statsApiController');
const usersApiController = require('../../controllers/api/usersApiController');
const authApiController = require('../../controllers/api/authApiController');
const verifyToken = require('../../middlewares/verifyToken');
const requireAdmin = require('../../middlewares/requireAdmin');

// RUTAS DE PRODUCTOS

// Consultas públicas
router.get('/products', productsApiController.getAll);
router.get('/products/:id', productsApiController.getById);

// Operaciones exclusivas para administradores
router.post('/products', verifyToken, requireAdmin, productsApiController.create);
router.put('/products/:id', verifyToken, requireAdmin, productsApiController.update);
router.delete('/products/:id', verifyToken, requireAdmin, productsApiController.remove);

// RUTAS DE CATEGORÍAS
router.get('/categories', categoriesApiController.getAll);
router.get('/categories/:id', categoriesApiController.getById);
router.post('/categories', verifyToken, categoriesApiController.create);
router.put('/categories/:id', verifyToken, categoriesApiController.update);
router.delete('/categories/:id', verifyToken, categoriesApiController.remove);

// RUTA DE ESTADÍSTICAS
router.get('/stats', statsApiController.getStats);
// RUTAS DE USUARIOS
router.post('/users/register', usersApiController.register);
// RUTAS DE AUTENTICACIÓN
router.post('/auth/login', authApiController.login);

module.exports = router;