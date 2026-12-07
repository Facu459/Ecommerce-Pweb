
const elementoEstadoConexion = document.getElementById('estado-conexion');
const elementoTextoConexion = document.getElementById('estado-conexion-texto');

let conexionWebSocket;
let temporizadorReconexion;
let paginaAbandonada = false;

let tiempoReconectar = 1000;
const tiempoReconectarMaximo = 10000;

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

    conexionWebSocket.onmessage = (evento) => {
    const mensaje = JSON.parse(evento.data);

    console.log('Mensaje WebSocket recibido:', mensaje);

    if (mensaje.tipo === 'actualizacion-carrito') {
        const contadorCarrito = document.getElementById('contador-carrito');

        if (contadorCarrito) {
            contadorCarrito.textContent = mensaje.cartTotal;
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
