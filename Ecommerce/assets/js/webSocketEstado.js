const elementoEstadoConexion = document.getElementById('estado-conexion');
const elementoTextoConexion = document.getElementById('estado-conexion-texto');

let conexionWebSocket;
let temporizadorReconexion;
let paginaAbandonada = false;
// Controla si el carrito pasó de tener productos a quedar vacío
const contadorInicial = document.getElementById('contador-carrito');
let cantidadAnteriorCarrito = Number(contadorInicial?.textContent.trim()) || 0;
let temporizadorNotificacionCarrito;

let tiempoReconectar = 1000;
const tiempoReconectarMaximo = 10000;

// Muestra una notificación temporal cuando el carrito queda vacío
const mostrarNotificacionCarritoVacio = () => {

    const notificacion = document.getElementById('notificacion-carrito-vacio');

    // Si no estamos en la página del carrito, no hacemos nada
    if (!notificacion) return;

    // Mostramos la notificación
    notificacion.hidden = false;

    // Cancelamos cualquier temporizador anterior
    clearTimeout(temporizadorNotificacionCarrito);

    // Ocultamos la notificación después de 3 segundos
    temporizadorNotificacionCarrito = setTimeout(() => {
        notificacion.hidden = true;
    }, 3000);
};

// Actualiza visualmente el estado de la conexión
const actualizarEstadoConexion = (conectado) => {
    elementoEstadoConexion.classList.remove('conectado', 'desconectado');

    if (conectado) {
        elementoEstadoConexion.classList.add('conectado');
        elementoTextoConexion.textContent = 'Conectado';
    } else {
        elementoEstadoConexion.classList.add('desconectado');
        elementoTextoConexion.textContent = 'Desconectado';
    }
};

// Determina el protocolo WebSocket según el protocolo de la página
const protocoloWebSocket = window.location.protocol === 'https:' ? 'wss:' : 'ws:';

// Construye la dirección del servidor WebSocket
const direccionWebSocket = `${protocoloWebSocket}//${window.location.host}`;

// Actualiza el contenido de la página del carrito
const actualizarVistaCarrito = (carrito) => {

    const listaProductos = document.getElementById('lista-productos-carrito');
    const contenidoCarrito = document.getElementById('contenido-carrito');
    const mensajeCarritoVacio = document.getElementById('carrito-vacio');
    const plantillaItem = document.getElementById('plantilla-item-carrito');
    const elementoTotal = document.getElementById('total-carrito');

    // Si no estamos en la página del carrito, no hacemos nada
    if (
        !listaProductos ||
        !contenidoCarrito ||
        !mensajeCarritoVacio ||
        !plantillaItem ||
        !elementoTotal
    ) {
        return;
    }

    // Eliminamos los productos que estaban mostrados
    listaProductos.innerHTML = '';

    // Si el carrito está vacío, mostramos el mensaje correspondiente
    if (carrito.length === 0) {
        contenidoCarrito.hidden = true;
        mensajeCarritoVacio.hidden = false;
        elementoTotal.textContent = '0';
        return;
    }

    // Si hay productos, mostramos el contenido del carrito
    contenidoCarrito.hidden = false;
    mensajeCarritoVacio.hidden = true;

    let totalCarrito = 0;

    // Recorremos los productos recibidos por WebSocket
    carrito.forEach(item => {

        // Creamos un elemento a partir de la plantilla HTML
        const nuevoItem = plantillaItem.content.cloneNode(true);
        const articulo = nuevoItem.querySelector('.cart-item');

        articulo.dataset.productId = item.id;

        // Actualizamos la imagen y el nombre
        const imagen = nuevoItem.querySelector('.imagen-producto');
        imagen.src = item.image;
        imagen.alt = item.name;

        nuevoItem.querySelector('.nombre-producto').textContent = item.name;

        // Actualizamos el precio
        nuevoItem.querySelector('.precio-producto').textContent = item.precio;

        // Actualizamos la cantidad
        nuevoItem.querySelector('.qty-count').textContent = item.quantity;

        // Actualizamos los identificadores de los formularios
        nuevoItem.querySelectorAll('input[name="productId"]').forEach(input => {
            input.value = item.id;
        });

        // Actualizamos el subtotal
        nuevoItem.querySelector('.subtotal-producto').textContent = item.subtotal;

        // Sumamos el subtotal al total general
        totalCarrito += Number(item.subtotal);

        // Agregamos el producto a la lista
        listaProductos.appendChild(nuevoItem);
    });

    // Actualizamos el total general
    elementoTotal.textContent = totalCarrito;
};


// Intercepta los formularios del carrito para evitar recargas
document.addEventListener('submit', async (evento) => {

    const formulario = evento.target;
    const direccion = formulario.getAttribute('action');

    // Identificamos los formularios relacionados con el carrito
    if (
        !direccion ||
        !(
            direccion.startsWith('/cart/add/') ||
            direccion === '/cart/update' ||
            direccion === '/cart/clear'
        )
    ) {
        return;
    }

    // Evitamos el envío tradicional del formulario
    evento.preventDefault();

    try {
        const respuesta = await fetch(formulario.getAttribute('action'), {
            method: 'POST',
            body: new URLSearchParams(new FormData(formulario)),
            headers: {
                'Accept': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        });

        const resultado = await respuesta.json();

        // Comprobamos si ocurrió algún error
        if (!respuesta.ok) {
            alert(resultado.error || 'No se pudo actualizar el carrito.');
            return;
        }

        // Actualizamos el contador del encabezado
        const contadorCarrito = document.getElementById('contador-carrito');

        if (contadorCarrito) {
            contadorCarrito.textContent = resultado.cartTotal;
        }

        // Actualizamos la página del carrito
        actualizarVistaCarrito(resultado.cart);

    } catch (error) {
        console.error('Error al actualizar el carrito:', error);
        alert('Ocurrió un error al comunicarse con el servidor.');
    }
});


// Establece una conexión WebSocket
const conectarWebSocket = () => {
    if (paginaAbandonada) return;

    conexionWebSocket = new WebSocket(direccionWebSocket);

    // Cuando la conexión se establece correctamente
    conexionWebSocket.onopen = () => {
        actualizarEstadoConexion(true);

        // Reinicia el tiempo de espera para futuras reconexiones
        tiempoReconectar = 1000;

        console.log('Conexión WebSocket establecida correctamente');
    };

    // Cuando se recibe un mensaje
    conexionWebSocket.onmessage = (evento) => {
        const mensaje = JSON.parse(evento.data);

        console.log('Mensaje WebSocket recibido:', mensaje);

        // Identificamos el tipo de evento recibido
        if (mensaje.type === 'cartUpdated') {

            // Obtenemos los datos del carrito
            const datosCarrito = mensaje.payload;
            // Detectamos si el carrito pasó de tener productos a quedar vacío
            const cantidadActualCarrito = Number(datosCarrito.items);

            if (
                cantidadAnteriorCarrito > 0 &&
                cantidadActualCarrito === 0
            ) {
                mostrarNotificacionCarritoVacio();
            }

            // Guardamos la cantidad actual para la próxima notificación
            cantidadAnteriorCarrito = cantidadActualCarrito;

            // Actualizamos el contador del encabezado
            const contadorCarrito = document.getElementById('contador-carrito');

            if (contadorCarrito) {
                contadorCarrito.textContent = datosCarrito.items;
            }

            // Actualizamos el contenido de la página del carrito
            if (datosCarrito.cart) {
                actualizarVistaCarrito(datosCarrito.cart);
            }
        }
    };

    // Cuando la conexión se cierra
    conexionWebSocket.onclose = () => {
        actualizarEstadoConexion(false);

        console.log('Conexión WebSocket cerrada');

        // Evita reconectar si la página está siendo abandonada
        if (paginaAbandonada) return;

        // Programa un nuevo intento de conexión
        temporizadorReconexion = setTimeout(() => {
            conectarWebSocket();
        }, tiempoReconectar);

        // Aumenta progresivamente el tiempo entre intentos
        tiempoReconectar = Math.min(
            tiempoReconectar * 2,
            tiempoReconectarMaximo
        );
    };

    // Cuando ocurre un error
    conexionWebSocket.onerror = () => {
        actualizarEstadoConexion(false);

        console.error('Error en la conexión WebSocket');
    };
};


// Inicia la conexión
conectarWebSocket();

// Cierra la conexión cuando la persona abandona la página
window.addEventListener('pagehide', () => {
    paginaAbandonada = true;

    // Cancela cualquier reconexión pendiente
    clearTimeout(temporizadorReconexion);

    if (
        conexionWebSocket &&
        (
            conexionWebSocket.readyState === WebSocket.OPEN ||
            conexionWebSocket.readyState === WebSocket.CONNECTING
        )
    ) {
        conexionWebSocket.close();
    }
});
