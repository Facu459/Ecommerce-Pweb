const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {

    // Obtener la cabecera Authorization
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            error: 'Token de autenticación requerido'
        });
    }

    // Comprobar el formato Bearer <token>
    const coincidencia = authorization.trim().match(/^Bearer\s+(\S+)$/i);

    if (!coincidencia) {
        return res.status(401).json({
            error: 'Formato de autorización inválido. Se requiere Bearer <token>'
        });
    }

    const token = coincidencia[1];

    // Comprobar que exista la clave secreta
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            error: 'Error de configuración de autenticación'
        });
    }

    try {
        // Verificar la firma y la expiración del JWT
        const usuario = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        // Guardar los datos obtenidos en la solicitud
        req.user = usuario;

        // Continuar hacia el siguiente middleware o controlador
        next();

    } catch (error) {

        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({
                error: 'El token ha expirado'
            });
        }

        return res.status(401).json({
            error: 'Token inválido'
        });
    }
};

module.exports = verifyToken;
