const db = require('../../db/database');

const userModel = {

    // Obtener un usuario por ID
    getById: (id) => {
        return db.prepare(`
            SELECT id, name, email, role, created_at
            FROM users
            WHERE id = ?
        `).get(id);
    },

    // Obtener un usuario por email
    getByEmail: (email) => {
        return db.prepare(`
            SELECT *
            FROM users
            WHERE email = ?
        `).get(email);
    },

    // Crear un usuario
    create: (data) => {
        const resultado = db.prepare(`
            INSERT INTO users (name, email, password_hash, role)
            VALUES (?, ?, ?, ?)
        `).run(
            data.name,
            data.email,
            data.password_hash,
            data.role
        );

        return userModel.getById(resultado.lastInsertRowid);
    }
};

module.exports = userModel;