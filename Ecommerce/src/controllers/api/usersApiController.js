const usersService = require('../../services/usersService');

const usersApiController = {

    // Registrar un usuario
    register: async (req, res) => {
        const { name, email, password } = req.body || {};

        // Validar campos obligatorios
        if (
            typeof name !== 'string' || !name.trim() ||
            typeof email !== 'string' || !email.trim() ||
            typeof password !== 'string' || password.length === 0
        ) {
            return res.status(400).json({
                error: 'Todos los campos son obligatorios'
            });
        }

        // Normalizar y validar el email
        const correo = email.trim().toLowerCase();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
            return res.status(400).json({
                error: 'El email no es válido'
            });
        }

        try {
            const nuevoUsuario = await usersService.register({
                name: name.trim(),
                email: correo,
                password
            });

            // Comprobar si el email ya estaba registrado
            if (!nuevoUsuario) {
                return res.status(409).json({
                    error: 'El email ya está registrado'
                });
            }

            return res.status(201).json({
                message: 'Usuario registrado correctamente',
                user: nuevoUsuario
            });

        } catch (error) {
            console.error('Error al registrar usuario:', error);

            if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
                return res.status(409).json({
                    error: 'El email ya está registrado'
                });
            }

            return res.status(500).json({
                error: 'Error interno del servidor'
            });
        }
    }
};

module.exports = usersApiController;