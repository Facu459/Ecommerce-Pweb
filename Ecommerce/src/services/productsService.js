const db = require('../../db/database');

const productsService = {

// 1. Obtener el total de productos
    count: () => {
        return db.prepare('SELECT COUNT(*) AS total FROM products').get().total;
    },

    // 2. Obtener todos los productos desde SQLite
    getAll: () => {
        return db.prepare('SELECT * FROM products').all();
    },

    // 3. Obtener un producto por ID
    /**
     * @param {number} id
     */
    getById: (id) => {
        // .get() devuelve el objeto si existe o undefined si no lo encuentra (igual que .find())
        return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    },

    // 4. Filtrar por categoría (insensible a mayúsculas/minúsculas)
    /**
     * @param {string} category
     */
    getByCategory: (category) => {
        return db
            .prepare('SELECT * FROM products WHERE LOWER(categoria) = LOWER(?)')
            .all(category);
    },

    // 5. Buscar por nombre (coincidencia parcial)
    /**
     * @param {string} query
     */
    searchByName: (query) => {
        return db
            .prepare('SELECT * FROM products WHERE LOWER(name) LIKE LOWER(?)')
            .all(`%${query}%`);
    },

    // 6. Ordenar por precio (compatible con sortByPrice('asc') y sortByPrice(products, 'asc'))
    /**
     * @param {string | Array<any>} arg1
     * @param {string} [arg2]
     */
    sortByPrice: (arg1, arg2) => {
        const order = typeof arg1 === 'string' ? arg1 : arg2;

        if (order === 'asc') {
            return db.prepare('SELECT * FROM products ORDER BY precio ASC').all();
        }
        if (order === 'desc') {
            return db.prepare('SELECT * FROM products ORDER BY precio DESC').all();
        }
        return db.prepare('SELECT * FROM products').all();
    },

    // 7. Obtener productos relacionados (misma categoría, distinto ID, aleatorios, máx. 4)
    /**
     * @param {{ id: number, categoria: string }} product
     */
    getRelated: (product) => {
        return db
            .prepare(`
                SELECT * FROM products 
                WHERE categoria = ? AND id != ? 
                ORDER BY RANDOM() 
                LIMIT 4
            `)
            .all(product.categoria, product.id);
    },

   
    // 8. Obtener productos sugeridos (destacados en orden aleatorio, máx. 4)
    /**
     * @param {number} [limit]
     */
    getSuggested: (limit = 4) => {
        return db
            .prepare(`
                SELECT * FROM products 
                WHERE destacado = 1 
                ORDER BY RANDOM() 
                LIMIT ?
            `)
            .all(limit);
    },

    // 9. Crear un producto
    create: (data) => {
        const resultado = db.prepare(`
            INSERT INTO products (name, precio, image, destacado, categoria, stock)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            data.name,
            data.precio,
            data.image || null,
            data.destacado ?? 0,
            data.categoria || null,
            data.stock ?? 10
        );

        return productsService.getById(resultado.lastInsertRowid);
    },

    // 10. Actualizar un producto
    update: (id, data) => {
        db.prepare(`
            UPDATE products
            SET name = ?, precio = ?, image = ?, destacado = ?, categoria = ?, stock = ?
            WHERE id = ?
        `).run(
            data.name,
            data.precio,
            data.image || null,
            data.destacado ?? 0,
            data.categoria || null,
            data.stock ?? 10,
            id
        );

        return productsService.getById(id);
    },

    // 11. Eliminar un producto
    remove: (id) => {
        return db.prepare('DELETE FROM products WHERE id = ?').run(id);
    }
};

module.exports = productsService;
