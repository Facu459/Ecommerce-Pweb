const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

const usersService = {

    // Registrar un usuario
    register: async (data) => {

        // Comprobar si el email ya existe
        const usuarioExistente = userModel.getByEmail(data.email);

        if (usuarioExistente) {
            return null;
        }

        // Hashear la contraseña
        const passwordHash = await bcrypt.hash(data.password, 10);

        // Crear el usuario con el rol consumer
        return userModel.create({
            name: data.name,
            email: data.email,
            password_hash: passwordHash,
            role: 'consumer'
        });
    }
};

module.exports = usersService;