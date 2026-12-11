const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const authService = {

    // Verificar las credenciales del usuario
    authenticate: async (email, password) => {

        const usuario = userModel.getByEmail(email);

        if (!usuario) {
            return null;
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!passwordValida) {
            return null;
        }

        // Devolver únicamente los datos públicos
        return {
            id: usuario.id,
            name: usuario.name,
            email: usuario.email,
            role: usuario.role
        };
    },

    // Iniciar sesión mediante JWT
    login: async (email, password) => {

        const usuario = await authService.authenticate(email, password);

        if (!usuario) {
            return null;
        }

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET no está configurada');
        }

        const token = jwt.sign(
            {
                email: usuario.email,
                role: usuario.role
            },
            process.env.JWT_SECRET,
            {
                subject: String(usuario.id),
                expiresIn: '1h'
            }
        );

        return {
            token,
            user: usuario
        };
    }
};

module.exports = authService;