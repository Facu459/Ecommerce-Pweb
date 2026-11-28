const db = require('../../db/database');

const productsService = {
    // 1. Obtener todos los productos desde SQLite
    getAll: () => {
        return db.prepare('SELECT * FROM products').all();
    },

    // 2. Obtener un producto por ID
    /**
     * @param {number} id
     */
    getById: (id) => {
        // .get() devuelve el objeto si existe o undefined si no lo encuentra (igual que .find())
        return db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    },

    // 3. Filtrar por categoría (insensible a mayúsculas/minúsculas)
    /**
     * @param {string} category
     */
    getByCategory: (category) => {
        return db
            .prepare('SELECT * FROM products WHERE LOWER(categoria) = LOWER(?)')
            .all(category);
    },

    // 4. Buscar por nombre (coincidencia parcial)
    /**
     * @param {string} query
     */
    searchByName: (query) => {
        return db
            .prepare('SELECT * FROM products WHERE LOWER(name) LIKE LOWER(?)')
            .all(`%${query}%`);
    },

    // 5. Ordenar por precio (compatible con sortByPrice('asc') y sortByPrice(products, 'asc'))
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

    // 6. Obtener productos relacionados (misma categoría, distinto ID, aleatorios, máx. 4)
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

    // 7. Obtener productos sugeridos (destacados en orden aleatorio, máx. 4)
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
    }
};

module.exports = productsService;