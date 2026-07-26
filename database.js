const mysql = require('mysql2/promise');

/**
 * CONFIGURACIÓN DE CONEXIÓN A MYSQL (XAMPP)
 * Usamos createPool en lugar de createConnection para manejar 
 * múltiples consultas concurrentes de forma eficiente.
 */
const pool = mysql.createPool({
    host: 'localhost',       // Apunta al servidor local de XAMPP
    user: 'root',            // Usuario por defecto de XAMPP
    password: '',            // Sin contraseña por defecto
    database: 'tienda',      // El esquema que creaste en phpMyAdmin
    port: 3306,              // Puerto predeterminado de MySQL
    
    // Configuraciones avanzadas del Pool
    waitForConnections: true,
    connectionLimit: 10,     // Máximo de conexiones simultáneas
    queueLimit: 0            // Sin límite de consultas en cola
});

console.log('✅ Módulo de base de datos configurado.');

// Exportamos el pool para que el servidor web lo utilice
module.exports = pool;