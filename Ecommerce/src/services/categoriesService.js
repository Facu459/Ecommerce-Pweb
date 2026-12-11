const db = require('../../db/database');

const categoriesService = {

    // Obtener el total de categorías
count: () => {
    return db.prepare('SELECT COUNT(*) AS total FROM categories').get().total;
},

    // 1. Obtener todas las categorías
    getAll: () => {
        return db.prepare('SELECT * FROM categories').all();
    },

    // 2. Obtener una categoría por ID
    getById: (id) => {
        return db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
    },

    // 3. Crear una categoría
    create: (data) => {
        const resultado = db.prepare(`
            INSERT INTO categories (name)
            VALUES (?)
        `).run(data.name);

        return categoriesService.getById(resultado.lastInsertRowid);
    },

    // 4. Actualizar una categoría
    update: (id, data) => {
        db.prepare(`
            UPDATE categories
            SET name = ?
            WHERE id = ?
        `).run(data.name, id);

        return categoriesService.getById(id);
    },

    // 5. Eliminar una categoría
    remove: (id) => {
        return db.prepare('DELETE FROM categories WHERE id = ?').run(id);
    }
};

module.exports = categoriesService;