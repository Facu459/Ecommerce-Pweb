const authService = require('../services/authService');

const userController = {

    // Mostrar página de login
    login: (req, res) => {

        if (req.session.user) {
            return res.redirect('/');
        }

        res.render('pages/login', { error: null });
    },

    // Procesar inicio de sesión
    processLogin: async (req, res, next) => {

        const { email, password } = req.body || {};

        // Validar campos obligatorios
        if (
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || !password
        ) {
            return res.status(400).render('pages/login', {
                error: 'Completá el email y la contraseña.'
            });
        }

        try {

            // Verificar credenciales
            const usuario = await authService.authenticate(
                email.trim().toLowerCase(),
                password
            );

            if (!usuario) {
                return res.status(401).render('pages/login', {
                    error: 'Email o contraseña incorrectos.'
                });
            }

            // Guardar identidad del usuario en la sesión
            req.session.user = usuario;

            // Guardar la sesión antes de redirigir
            req.session.save((error) => {
                if (error) {
                    return next(error);
                }

                res.redirect('/');
            });

        } catch (error) {
            next(error);
        }
    },

    // Mostrar página de registro
    register: (req, res) => {

        if (req.session.user) {
            return res.redirect('/');
        }

        res.render('pages/register');
    },

    // Cerrar sesión
    logout: (req, res, next) => {

        req.session.destroy((error) => {

            if (error) {
                return next(error);
            }

            res.clearCookie('connect.sid');

            res.redirect('/');
        });
    },

        // Mostrar la sección de pedidos del usuario
    myOrders: (req, res) => {
        res.render('pages/orders');
    },

    // Mostrar el panel de administración
    admin: (req, res) => {
        res.render('pages/admin');
    }
};

module.exports = userController;