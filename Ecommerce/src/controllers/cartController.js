const servicioCarrito = require('../services/cartService');
const servicioProductos = require('../services/productsService');
const { normalizeId } = require('../utils/normalizador');
const servicioWebSocket = require('../services/webSocketService');

// Notifica a todas las conexiones de una sesión sobre el total del carrito

// Notifica a todas las conexiones de una sesión sobre el estado del carrito
const notificarActualizacionCarrito = (req) => {
    const carrito = servicioCarrito.getCart(req.session);

    servicioWebSocket.notificarCarrito(
        req.sessionID,
        carrito
    );
};

// Determina si la solicitud fue enviada mediante fetch
const esSolicitudFetch = (req) => {
    return req.headers.accept?.includes('application/json') ||
        req.headers['x-requested-with'] === 'XMLHttpRequest';
};

// Responde con los datos actualizados del carrito o redirige
const responderActualizacionCarrito = (req, res) => {
    if (esSolicitudFetch(req)) {
        const carrito = servicioCarrito.getCart(req.session);

        const total = carrito.reduce(
            (acumulado, item) => acumulado + item.subtotal,
            0
        );

        const cartTotal = carrito.reduce(
            (acumulado, item) => acumulado + item.quantity,
            0
        );

        return res.json({
            cart: carrito,
            total,
            cartTotal
        });
    }

    return res.redirect('/cart');
};

const controladorCarrito = {
    viewCart: (req, res) => {
        const carrito = servicioCarrito.getCart(req.session);
        const total = servicioCarrito.getTotal(req.session);
        const productosSugeridos = servicioProductos.getSuggested(4);

        res.render('pages/cart', {
            cart: carrito,
            total,
            suggestedProducts: productosSugeridos
        });
    },

    add: (req, res) => {
        let idProducto = req.idNormalizado;

        if (!idProducto) {
            const resultado = normalizeId(req.params.id);
            if (!resultado.valido) {
                return resultado.status === 400
                    ? res.status(400).send(resultado.mensaje)
                    : res.status(404).render('pages/404');
            }
            idProducto = resultado.id;
        }

        const cantidadSolicitada = req.body && req.body.quantity ? req.body.quantity : 1;
        const agregado = servicioCarrito.add(req.session, idProducto, cantidadSolicitada);

        if (!agregado) {
    if (esSolicitudFetch(req)) {
        return res.status(400).json({
            error: 'No se pudo agregar el producto. Puede que no tenga stock disponible.'
        });
    }

    return res.redirect(`/products/${idProducto}`);
}

        notificarActualizacionCarrito(req);

        return responderActualizacionCarrito(req, res);
    },

   
update: (req, res) => {
    let idProducto = req.idNormalizado;

    if (!idProducto) {
        const idCrudo = req.body.id || req.body.productId;
        const resultado = normalizeId(idCrudo);

        if (!resultado.valido) {
            return resultado.status === 400
                ? res.status(400).send(resultado.mensaje)
                : res.status(404).render('pages/404');
        }

        idProducto = resultado.id;
    }

    const accion = req.body.action;
    let carritoModificado = false;

    if (accion) {
        const carritoActual = servicioCarrito.getCart(req.session);
        const itemActual = carritoActual.find(
            item => item.id === idProducto
        );

        if (itemActual) {
            if (accion === 'increase' || accion === 'sumar') {
                carritoModificado = servicioCarrito.updateQuantity(
                    req.session,
                    idProducto,
                    itemActual.quantity + 1
                );

            } else if (accion === 'decrease' || accion === 'restar') {
                carritoModificado = servicioCarrito.updateQuantity(
                    req.session,
                    idProducto,
                    itemActual.quantity - 1
                );

            } else if (accion === 'remove' || accion === 'eliminar') {
                servicioCarrito.remove(req.session, idProducto);
                carritoModificado = true;
            }
        }

    } else {
        carritoModificado = servicioCarrito.updateQuantity(
            req.session,
            idProducto,
            req.body.quantity
        );
    }

    if (carritoModificado) {
    notificarActualizacionCarrito(req);
}

    return responderActualizacionCarrito(req, res);
},

    clear: (req, res) => {
    servicioCarrito.empty(req.session);

    notificarActualizacionCarrito(req);

    return responderActualizacionCarrito(req, res);
}
};

module.exports = controladorCarrito;