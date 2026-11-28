const servicioProductos = require('../services/productsService');
const { normalizeId } = require('../utils/normalizador');

const controladorProductos = {
    list: (req, res) => {
        let productos = servicioProductos.getAll();
        const ordenPrecio = req.query.sort;

        if (ordenPrecio === 'asc' || ordenPrecio === 'desc') {
            productos = servicioProductos.sortByPrice(productos, ordenPrecio);
        }

        res.render('pages/products', { products: productos });
    },

    search: (req, res) => {
        const textoBusqueda = req.query.query;
        let resultados = [];

        if (textoBusqueda) {
            resultados = servicioProductos.searchByName(textoBusqueda);
        }

        res.render('pages/search', {
            products: resultados,
            query: textoBusqueda
        });
    },

    detail: (req, res) => {
        // Reutiliza el producto validado por el middleware o ejecuta normalizeId como respaldo
        let producto = req.productoValidado;

        if (!producto) {
            const resultado = normalizeId(req.params.id);
            if (!resultado.valido) {
                return resultado.status === 400
                    ? res.status(400).send(resultado.mensaje)
                    : res.status(404).render('pages/404');
            }
            producto = resultado.producto;
        }

        const productosRelacionados = servicioProductos.getRelated(producto);
        res.render('pages/product', {
            product: producto,
            relatedProducts: productosRelacionados
        });
    }
};

module.exports = controladorProductos;