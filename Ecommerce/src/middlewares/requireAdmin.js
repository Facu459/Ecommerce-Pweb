const requireAdmin = (req, res, next) => {

    // Comprobar que el usuario esté autenticado
    if (!req.user) {
        return res.status(401).json({
            error: 'Autenticación requerida'
        });
    }

    // Comprobar que el usuario tenga el rol de administrador
    if (req.user.role !== 'admin') {
        return res.status(403).json({
            error: 'Acceso denegado. Se requieren permisos de administrador'
        });
    }

    // Si es administrador, permitir continuar
    next();
};

module.exports = requireAdmin;