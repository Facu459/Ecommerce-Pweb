const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const requireLogin = require('../middlewares/requireLogin');
const requireAdminSession = require('../middlewares/requireAdminSession');

router.get('/login', userController.login);
router.post('/login', userController.processLogin);

router.get('/register', userController.register);

router.post('/logout', userController.logout);
router.get('/orders', requireLogin, userController.myOrders);
router.get('/admin', requireAdminSession, userController.admin);

module.exports = router;