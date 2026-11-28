const servicioProductos = require('../services/productsService');

/**
 * Valida que el ID sea un entero positivo y que exista en SQLite.
 * Devuelve el estado HTTP correspondiente (200, 400 o 404) junto con el producto.
 */
const normalizeId = (idCrudo) => {
    const textoId = String(idCrudo ?? '').trim();

    // 1. Validar estrictamente que sea numérico entero positivo
    if (!/^\d+$/.test(textoId)) {
        return {
            valido: false,
            status: 400,
            mensaje: 'Error 400: El ID del producto debe ser un número entero válido.',
            id: null,
            producto: null
        };
    }

    const idNumerico = Number(textoId);
    if (!Number.isSafeInteger(idNumerico) || idNumerico <= 0) {
        return {
            valido: false,
            status: 400,
            mensaje: 'Error 400: El ID del producto está fuera de rango.',
            id: null,
            producto: null
        };
    }

    // 2. Validar existencia en la base de datos SQLite
    const productoEncontrado = servicioProductos.getById(idNumerico);
    if (!productoEncontrado) {
        return {
            valido: false,
            status: 404,
            mensaje: 'Error 404: El producto solicitado no existe.',
            id: idNumerico,
            producto: null
        };
    }

    // 3. ID válido y existente en la base
    return {
        valido: true,
        status: 200,
        mensaje: 'OK',
        id: idNumerico,
        producto: productoEncontrado
    };
};

/**
 * Middleware de Express que intercepta cualquier ruta con ID (por params o body)
 * y responde automáticamente con 400 o 404 antes de llegar al controlador.
 */
const validarIdProducto = (req, res, next) => {
    const idCrudo = req.params.id ?? req.body?.id ?? req.body?.productId;
    const resultado = normalizeId(idCrudo);


    //podria agregar una vista de error 404 en views/pages/404.ejs y renderizarla en lugar de enviar un mensaje de texto
    if (!resultado.valido) {
        if (resultado.status === 400) {
            return res.status(400).render('pages/400');
        }
        return res.status(404).render('pages/404');
    }

    // Adjuntamos el ID limpio y el producto ya validado para reutilizarlos en el controlador
    req.idNormalizado = resultado.id;
    req.productoValidado = resultado.producto;
    next();
};

module.exports = {
    normalizeId,
    validarIdProducto
};