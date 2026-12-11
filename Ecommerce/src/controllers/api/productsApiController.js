    const productsService = require('../../services/productsService');

    const productsApiController = {
        // Obtener todos los productos
        getAll: (req, res) => {
            const productos = productsService.getAll();
            res.json(productos);
        },

        // Obtener un producto por ID
    getById: (req, res) => {
        const producto = productsService.getById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                error: 'Producto no encontrado'
            });
        }

        res.json(producto);
    },

    // Crear un producto
    create: (req, res) => {
        const nuevoProducto = productsService.create(req.body);
        res.status(201).json(nuevoProducto);
    },

        // Actualizar un producto
    update: (req, res) => {
        const producto = productsService.getById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                error: 'Producto no encontrado'
            });
        }

        const productoActualizado = productsService.update(
            req.params.id,
            req.body
        );

        res.json(productoActualizado);
    },

        // Eliminar un producto
    remove: (req, res) => {
        const producto = productsService.getById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                error: 'Producto no encontrado'
            });
        }

        productsService.remove(req.params.id);

        res.status(204).send();
    }

    };

    module.exports = productsApiController;