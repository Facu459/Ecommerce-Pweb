const requireAdminSession = (req, res, next) => {

    // Comprobar si existe una sesión autenticada
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Comprobar si el usuario es administrador
    if (req.session.user.role !== 'admin') {
        return res.status(403).send(
            'Acceso denegado. Se requieren permisos de administrador.'
        );
    }

    next();
};

module.exports = requireAdminSession;