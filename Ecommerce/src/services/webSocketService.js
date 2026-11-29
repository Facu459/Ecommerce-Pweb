
const WebSocket = require('ws');

const servicioWebSocket = {
    servidorWebSocket: null,
    conexionesActivas: new Set(),

    // Inicializa el servidor WebSocket asociado al servidor HTTP
    iniciar: (servidorHTTP) => {
        servicioWebSocket.servidorWebSocket = new WebSocket.Server({
            server: servidorHTTP
        });

        // Se ejecuta cuando un navegador establece una conexión
        servicioWebSocket.servidorWebSocket.on('connection', (conexion) => {
            servicioWebSocket.conexionesActivas.add(conexion);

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
                console.error('Error en conexión WebSocket:', error.message);
            });
        });

        console.log('Servidor WebSocket inicializado correctamente.');
    }
};

module.exports = servicioWebSocket;

/*
¿Qué hace cada parte?
new WebSocket.Server({ server: servidorHTTP })

Asocia el servidor WebSocket al servidor HTTP existente. No creamos otro puerto: ambos protocolos convivirán en el mismo servidor.

new Set()

Es una colección que permite almacenar conexiones activas. Usamos un Set porque cada conexión es un objeto único y podemos agregarla o quitarla fácilmente.

Evento connection

Se dispara cuando un navegador logra conectarse al servidor.

Evento close

Se dispara cuando la conexión termina. Eliminamos la conexión del conjunto para no mantener referencias a clientes desconectados.

Evento error

Nos permite registrar problemas de una conexión individual sin dejar que pasen inadvertidos.*/