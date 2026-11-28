const servicioProductos = require('../services/productsService');

const controladorPrincipal = {
    home: (req, res) => {
        const suggested = servicioProductos.getSuggested(4);
        const mostWanted = servicioProductos.getSuggested(8);

        res.render('pages/index', {
            suggested,
            mostWanted
        });
    }
};

module.exports = controladorPrincipal;