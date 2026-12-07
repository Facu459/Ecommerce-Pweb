
const WebSocket = require('ws');

const servicioWebSocket = {
    servidorWebSocket: null,
    conexionesActivas: new Map(),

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
    notificarCarrito: (idSesion, totalProductos) => {

        servicioWebSocket.conexionesActivas.forEach(
            (sesionConexion, conexion) => {

                if (
                    sesionConexion === idSesion &&
                    conexion.readyState === WebSocket.OPEN
                ) {
                    conexion.send(JSON.stringify({
                        tipo: 'actualizacion-carrito',
                        cartTotal: totalProductos
                    }));
                }
            }
        );
    }
};

module.exports = servicioWebSocket;



