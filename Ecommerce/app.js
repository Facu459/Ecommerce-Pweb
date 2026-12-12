require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;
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
const apiRoutes = require('./src/routes/api/apiRoutes');

// configuracion del motor de vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src/views')); // <- Apunta a la nueva carpeta


app.use(expressLayouts);
// Le decimos a Express dónde estará nuestro archivo base
app.set('layout', 'layouts/main');

// Permite que express lea CSS y las imágenes
app.use(express.static(path.join(__dirname, 'assets')));

// Permite solicitudes desde otros dominios o puertos
app.use(cors());

// Permite interpretar cuerpos de peticiones en formato JSON
app.use(express.json());

// Permite interpretar datos enviados desde formularios
app.use(express.urlencoded({ extended: false }));

const middlewareSesion = session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: true
});

app.use(middlewareSesion);
// Compartir el usuario autenticado con las vistas EJS
app.use((req, res, next) => {
    res.locals.usuario = req.session.user || null;
    next();
});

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
app.use('/api', apiRoutes);


// 1ro: MANEJO DE ERROR 404 (Rutas no encontradas)
app.use((req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
        return res.status(404).json({
            error: 'Ruta de API no encontrada'
        });
    }

    res.status(404).render('pages/404');
});

// 2do y ÚLTIMO: MANEJO DE ERROR 500 (Errores internos)
app.use((err, req, res, next) => {
    console.error(err.stack);

    if (req.originalUrl.startsWith('/api')) {
        return res.status(err.status || 500).json({
            error: err.status && err.status < 500
                ? err.message
                : 'Error interno del servidor'
        });
    }

    res.status(500).render('pages/500');
});

// Creamos el servidor HTTP a partir de Express
const servidorHTTP = http.createServer(app);

// Inicializamos WebSockets sobre el servidor HTTP
servicioWebSocket.iniciar(servidorHTTP, middlewareSesion);


// Levantamos el servidor
servidorHTTP.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor funcionando en el puerto ${PORT}`);
});