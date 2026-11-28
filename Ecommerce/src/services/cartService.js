const servicioProductos = require('./productsService');

const servicioCarrito = {
    // Asegura que el arreglo del carrito exista en la sesión (solo guarda { id, quantity })
    initCart: (sesion) => {
        if (!Array.isArray(sesion.cart)) {
            sesion.cart = [];
        }
        return sesion.cart;
    },

    // Devuelve el carrito completo con los datos y precios reales desde SQLite
    getCart: (sesion) => {
        const carritoCrudo = servicioCarrito.initCart(sesion);
        const carritoCompleto = [];
        const itemsValidosSesion = [];

        for (const entrada of carritoCrudo) {
            // Validamos que el producto siga existiendo en SQLite
            const producto = servicioProductos.getById(entrada.id);

            if (producto) {
                const cantidad = parseInt(entrada.quantity, 10) || 1;
                itemsValidosSesion.push({ id: producto.id, quantity: cantidad });

                carritoCompleto.push({
                    id: producto.id,
                    name: producto.name,
                    precio: producto.precio,
                    image: producto.image,
                    categoria: producto.categoria,
                    stock: producto.stock,
                    quantity: cantidad,
                    subtotal: producto.precio * cantidad
                });
            }
        }

        // Sincronizamos la sesión por si algún producto fue eliminado de la base
        sesion.cart = itemsValidosSesion;
        return carritoCompleto;
    },

    // Agregar producto validando existencia y stock en SQLite
    add: (sesion, productoOId, cantidad = 1) => {
        const idProducto = typeof productoOId === 'object'
            ? productoOId.id
            : parseInt(productoOId, 10);
        const producto = servicioProductos.getById(idProducto);

        // Si no existe en la base o no tiene stock, no se agrega
        if (!producto || producto.stock <= 0) {
            return false;
        }

        const carritoCrudo = servicioCarrito.initCart(sesion);
        const cantidadAAgregar = Math.max(1, parseInt(cantidad, 10) || 1);
        const entradaExistente = carritoCrudo.find(item => item.id === producto.id);

        if (entradaExistente) {
            entradaExistente.quantity += cantidadAAgregar;
        } else {
            // Solo persistimos ID y cantidad en la sesión
            carritoCrudo.push({ id: producto.id, quantity: cantidadAAgregar });
        }

        return true;
    },

    // Quitar producto del carrito
    remove: (sesion, idProducto) => {
        const idNormalizado = parseInt(idProducto, 10);
        const carritoCrudo = servicioCarrito.initCart(sesion);
        sesion.cart = carritoCrudo.filter(item => item.id !== idNormalizado);
    },

    // Modificar cantidad validando que el producto exista en SQLite
    updateQuantity: (sesion, idProducto, cantidad) => {
        const idNormalizado = parseInt(idProducto, 10);
        const nuevaCantidad = parseInt(cantidad, 10);
        const producto = servicioProductos.getById(idNormalizado);

        if (!producto) {
            servicioCarrito.remove(sesion, idNormalizado);
            return false;
        }

        if (isNaN(nuevaCantidad) || nuevaCantidad <= 0) {
            servicioCarrito.remove(sesion, idNormalizado);
            return true;
        }

        const carritoCrudo = servicioCarrito.initCart(sesion);
        const entrada = carritoCrudo.find(item => item.id === idNormalizado);

        if (entrada) {
            entrada.quantity = nuevaCantidad;
            return true;
        }
        return false;
    },

    // Vaciar carrito
    empty: (sesion) => {
        sesion.cart = [];
    },

    // Calcular total usando exclusivamente los precios reales obtenidos de SQLite
    getTotal: (sesion) => {
        const carritoCompleto = servicioCarrito.getCart(sesion);
        return carritoCompleto.reduce((acumulado, item) => acumulado + (item.precio * item.quantity), 0);
    }
};

module.exports = servicioCarrito;