const authService = require('../../services/authService');

const authApiController = {

    // Iniciar sesión
    login: async (req, res, next) => {
        const { email, password } = req.body || {};

        // Validar campos obligatorios
        if (
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || password.length === 0
        ) {
            return res.status(400).json({
                error: 'El email y la contraseña son obligatorios'
            });
        }

        try {
            // Delegar la autenticación al servicio
            const resultado = await authService.login(
                email.trim().toLowerCase(),
                password
            );

            // Credenciales incorrectas
            if (!resultado) {
                return res.status(401).json({
                    error: 'Credenciales inválidas'
                });
            }

            // Inicio de sesión exitoso
            return res.status(200).json({
                message: 'Inicio de sesión exitoso',
                token: resultado.token,
                user: resultado.user
            });

        } catch (error) {
            return next(error);
        }
    }
};

module.exports = authApiController;