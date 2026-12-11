const requireLogin = (req, res, next) => {

    // Comprobar si existe un usuario autenticado
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Permitir continuar
    next();
};

module.exports = requireLogin;