const servicioCarrito = require('../services/cartService');
const servicioProductos = require('../services/productsService');
const { normalizeId } = require('../utils/normalizador');
const servicioWebSocket = require('../services/webSocketService');

// Notifica a todas las conexiones de una sesión sobre el total del carrito
const notificarActualizacionCarrito = (req) => {
    const carrito = servicioCarrito.getCart(req.session);

    let totalProductos = 0;

    for (const item of carrito) {
        totalProductos += item.quantity;
    }

    servicioWebSocket.notificarCarrito(
        req.sessionID,
        totalProductos
    );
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

        // Si el producto existe en SQLite pero tiene stock 0, volvemos al detalle sin lanzar 404
        if (!agregado) {
            return res.redirect(`/products/${idProducto}`);
        }

        notificarActualizacionCarrito(req);

        res.redirect('/cart');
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

    res.redirect('/cart');
},

    clear: (req, res) => {
    servicioCarrito.empty(req.session);

    notificarActualizacionCarrito(req);

    res.redirect('/cart');
}
};

module.exports = controladorCarrito;