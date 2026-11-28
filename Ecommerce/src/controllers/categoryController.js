const productsService = require('../services/productsService');

const categoryController = {
    show: (req, res) => {
        const categoria = req.params.category.toLowerCase();
        
        // El servicio se encarga de filtrar
        const productosFiltrados = productsService.getByCategory(categoria);

        res.render('pages/category', { products: productosFiltrados, categoryName: categoria });
    }
};

module.exports = categoryController;