
const WebSocket = require('ws');

const servicioWebSocket = {
    servidorWebSocket: null,
    conexionesActivas: new Map(),


    // Construye el mensaje siguiendo el protocolo WebSocket
    serializarMensaje: (tipo, contenido) => {
        return JSON.stringify({
            type: tipo,
            payload: contenido
        });
    },

    // Envía un evento a una conexión específica
    emitirAConexion: (conexion, tipo, contenido) => {
        if (conexion.readyState !== WebSocket.OPEN) return;

        conexion.send(
            servicioWebSocket.serializarMensaje(tipo, contenido)
        );
    },

    // Envía un evento a todas las conexiones activas
    emitirBroadcast: (tipo, contenido) => {
        servicioWebSocket.conexionesActivas.forEach(
            (idSesion, conexion) => {
                servicioWebSocket.emitirAConexion(
                    conexion,
                    tipo,
                    contenido
                );
            }
        );
    },


    // Inicializa el servidor WebSocket asociado al servidor HTTP
    iniciar: (servidorHTTP, middlewareSesion) => {
        servicioWebSocket.servidorWebSocket = new WebSocket.Server({
            noServer: true
        });

        // Intercepta las solicitudes de conexión WebSocket
        servidorHTTP.on('upgrade', (solicitud, socket, cabecera) => {

            // Recupera la sesión de Express asociada a la solicitud
            middlewareSesion(solicitud, {}, () => {

                if (!solicitud.sessionID) {
                    socket.destroy();
                    return;
                }

                // Completa la conexión WebSocket
                servicioWebSocket.servidorWebSocket.handleUpgrade(
                    solicitud,
                    socket,
                    cabecera,
                    (conexion) => {
                        servicioWebSocket.servidorWebSocket.emit(
                            'connection',
                            conexion,
                            solicitud
                        );
                    }
                );
            });
        });

        // Se ejecuta cuando un navegador establece una conexión
        servicioWebSocket.servidorWebSocket.on(
            'connection',
            (conexion, solicitud) => {

                const idSesion = solicitud.sessionID;

                // Asociamos la conexión con su sesión
                servicioWebSocket.conexionesActivas.set(
                    conexion,
                    idSesion
                );

                console.log(
                    `Nueva conexión WebSocket. Conexiones activas: ${servicioWebSocket.conexionesActivas.size}`
                );

                // Se ejecuta cuando el navegador se desconecta
                conexion.on('close', () => {
                    servicioWebSocket.conexionesActivas.delete(conexion);

                    console.log(
                        `Conexión WebSocket cerrada. Conexiones activas: ${servicioWebSocket.conexionesActivas.size}`
                    );
                });

                // Manejo de errores de una conexión individual
                conexion.on('error', (error) => {
                    console.error(
                        'Error en conexión WebSocket:',
                        error.message
                    );
                });
            }
        );

        console.log('Servidor WebSocket inicializado correctamente.');
    },

    
// Envía una actualización del carrito a todas las conexiones de una sesión

    // Envía una actualización del carrito a todas las conexiones de una sesión
    notificarCarrito: (idSesion, carrito) => {

        // Calculamos la cantidad total de unidades del carrito
        const totalProductos = carrito.reduce(
            (total, item) => total + item.quantity,
            0
        );

        // Calculamos el importe total del carrito
        const totalCarrito = carrito.reduce(
            (total, item) => total + item.subtotal,
            0
        );

        // Construimos el contenido de la notificación
        const contenido = {
            items: totalProductos,
            total: totalCarrito,
            cart: carrito
        };

        // Enviamos la actualización a todas las conexiones de esa sesión
        servicioWebSocket.conexionesActivas.forEach(
            (sesionConexion, conexion) => {
                if (sesionConexion === idSesion) {
                    servicioWebSocket.emitirAConexion(
                        conexion,
                        'cartUpdated',
                        contenido
                    );
                }
            }
        );
    }

};

module.exports = servicioWebSocket;
