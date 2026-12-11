const productsService = require('../../services/productsService');
const categoriesService = require('../../services/categoriesService');

const statsApiController = {
    // Obtener métricas generales de la tienda
    getStats: (req, res) => {
        const totalProducts = productsService.count();
        const totalCategories = categoriesService.count();

        res.json({
            totalProducts,
            totalCategories
        });
    }
};

module.exports = statsApiController;
