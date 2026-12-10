const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;
const session = require('express-session');
const expressLayouts = require('express-ejs-layouts');
const db = require('./db/database');
const http = require('http');
const servicioWebSocket = require('./src/services/webSocketService');

// importamos las rutas
const mainRoute = require('./src/routes/mainRoute');
const userRoute = require('./src/routes/userRoute');
const productRoute = require('./src/routes/productRoute');
const cartRoute = require('./src/routes/cartRoute');
const checkoutRoute = require('./src/routes/checkoutRoute');
const categoryRoute = require('./src/routes/categoryRoute');

// configuracion del motor de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views')); // <- Apunta a la nueva carpeta


app.use(expressLayouts);
// Le decimos a Express dónde estará nuestro archivo base
app.set('layout', 'layouts/main');

// Permite que express lea CSS y las imágenes
app.use(express.static(path.join(__dirname, 'assets')));

app.use(express.urlencoded({ extended: false }));

const middlewareSesion = session({
    secret: 'secreto_ecommerce',
    resave: false,
    saveUninitialized: true
});

app.use(middlewareSesion);

    // --- MIDDLEWARE GLOBAL DEL CARRITO ---
    app.use((req, res, next) => {
        // 1. Si el usuario aún no tiene un carrito en su sesión, se lo creamos vacío
        if (!req.session.cart) {
            req.session.cart = [];
        }

        // 2. Calculamos el total de ítems (asumiendo que cada producto guardado tiene una propiedad 'quantity' o 'cantidad')
        let totalItems = 0;
        
        // Si tu carrito guarda objetos así: { id: 1, quantity: 2 }
        req.session.cart.forEach(item => {
            totalItems += item.quantity || 1; 
        });

        // 3. res.locals hace que la variable 'cartTotal' exista en TODOS tus archivos .ejs
        res.locals.cartTotal = totalItems;

        // 4. next() le dice a Express que continúe hacia las rutas
        next();
    });

   
//  MVC
app.use('/', mainRoute);
app.use('/', userRoute);
app.use('/', productRoute);
app.use('/', cartRoute);
app.use('/', checkoutRoute);
app.use('/', categoryRoute);


// 1ro: MANEJO DE ERROR 404 (Rutas no encontradas)
app.use((req, res, next) => {
    res.status(404).render('pages/404');
});

// 2do y ÚLTIMO: MANEJO DE ERROR 500 (Errores internos)
// ¡Siempre debe ir al final de todo!
app.use((err, req, res, next) => {
    // Registra el error en la consola para los desarrolladores
    console.error(err.stack); 

    // Establecer el estado HTTP a 500
    res.status(500);

    // Renderizar la vista (asegúrate de que la ruta coincida con la ubicación real)
    res.render('pages/500'); // <-- Cambié '500' por 'pages/500' asumiendo que está junto al 404
});

// Creamos el servidor HTTP a partir de Express
const servidorHTTP = http.createServer(app);

// Inicializamos WebSockets sobre el servidor HTTP
servicioWebSocket.iniciar(servidorHTTP, middlewareSesion);


// Levantamos el servidor
servidorHTTP.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
}); 