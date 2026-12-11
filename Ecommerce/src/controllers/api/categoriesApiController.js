
const categoriesService = require('../../services/categoriesService');

const categoriesApiController = {

    // Obtener todas las categorías
    getAll: (req, res) => {
        const categorias = categoriesService.getAll();
        res.json(categorias);
    },

    // Obtener una categoría por ID
    getById: (req, res) => {
        const categoria = categoriesService.getById(req.params.id);

        if (!categoria) {
            return res.status(404).json({
                error: 'Categoría no encontrada'
            });
        }

        res.json(categoria);
    },

    // Crear una categoría
    create: (req, res) => {
        const nuevaCategoria = categoriesService.create(req.body);
        res.status(201).json(nuevaCategoria);
    },

    // Actualizar una categoría
    update: (req, res) => {
        const categoria = categoriesService.getById(req.params.id);

        if (!categoria) {
            return res.status(404).json({
                error: 'Categoría no encontrada'
            });
        }

        const categoriaActualizada = categoriesService.update(
            req.params.id,
            req.body
        );

        res.json(categoriaActualizada);
    },

    // Eliminar una categoría
    remove: (req, res) => {
        const categoria = categoriesService.getById(req.params.id);

        if (!categoria) {
            return res.status(404).json({
                error: 'Categoría no encontrada'
            });
        }

        categoriesService.remove(req.params.id);

        res.status(200).json({
            mensaje: 'Categoría eliminada correctamente'
        });
    }
};

module.exports = categoriesApiController;
