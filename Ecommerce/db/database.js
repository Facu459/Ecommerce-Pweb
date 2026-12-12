const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Ruta configurable para la base de datos SQLite
const dbPath = process.env.DB_PATH || path.join(__dirname, 'ecommerce.sqlite');
const schemaPath = path.join(__dirname, 'schema.sql');

// Creamos la carpeta de la base de datos si todavía no existe
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

// Inicializamos la conexión con SQLite
const db = new Database(dbPath);

// Activamos las claves foráneas (en SQLite vienen desactivadas por defecto)
db.pragma('foreign_keys = ON');

// Leemos y ejecutamos el esquema inicial para asegurar que las tablas existan
const schema = fs.readFileSync(schemaPath, 'utf-8');
db.exec(schema);
// Migración: agregar el rol a usuarios si todavía no existe
const columnasUsuarios = db.pragma('table_info(users)');

const tieneColumnaRole = columnasUsuarios.some(
    columna => columna.name === 'role'
);

if (!tieneColumnaRole) {
    db.exec(`
        ALTER TABLE users
        ADD COLUMN role TEXT NOT NULL DEFAULT 'consumer'
    `);
}

console.log('Base de datos SQLite conectada e inicializada correctamente.');

module.exports = db;