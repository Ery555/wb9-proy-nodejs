// server.js
const express = require('express');
const pool = require('./database'); // Importamos el pool de conexiones

const app = express();
const PORT = 3000;

// Middleware para procesar los datos enviados por formularios HTML (POST)
app.use(express.urlencoded({ extended: true }));

/**
 * RUTA GET: Muestra la consola vacía al entrar al navegador.
 */
app.get('/', (req, res) => {
    res.send(generarVistaHTML('', null, null, null));
});

/**
 * RUTA POST: Recibe la consulta SQL, la ejecuta y devuelve los resultados.
 */
app.post('/', async (req, res) => {
    const sql = req.body.query; // Capturamos lo que el usuario escribió
    let resultados = null;
    let columnas = null;
    let errorSql = null;
    let esComandoDML = false;

    try {
        // pool.query() envía la consulta a MySQL de forma asíncrona.
        // Retorna un arreglo de dos posiciones: [datos, metadatos_columnas]
        const [rows, fields] = await pool.query(sql);

        // Lógica de detección: SELECT vs INSERT/UPDATE/DELETE
        if (fields) {
            // Si hay "fields" (metadatos), fue un SELECT.
            resultados = rows;
            columnas = fields.map(campo => campo.name);
        } else {
            // Si "fields" es indefinido, fue un comando DML (no devuelve columnas)
            esComandoDML = true;
        }

    } catch (error) {
        // Capturamos cualquier error de sintaxis devuelto por MySQL
        errorSql = error.message;
    }

    // Devolvemos el HTML reconstruido con los nuevos datos
    res.send(generarVistaHTML(sql, resultados, columnas, errorSql, esComandoDML));
});

// Iniciamos el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
});

/**
 * FUNCIÓN DE RENDERIZADO (Server-Side Rendering manual)
 * En lugar de mezclar PHP y HTML, en Node.js inyectamos los datos en una plantilla literal.
 */
function generarVistaHTML(sql, resultados, columnas, errorSql, esComandoDML) {
    return `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Consola SQL - Node.js</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 30px; background-color: #f4f6f9; color: #333; }
            h1 { color: #2c3e50; margin-bottom: 5px; }
            .user-badge { display: inline-block; background-color: #e2e8f0; color: #475569; padding: 6px 14px; border-radius: 20px; font-size: 14px; font-weight: bold; margin-bottom: 25px; border: 1px solid #cbd5e1; }
            textarea { width: 100%; height: 120px; font-family: monospace; font-size: 14px; padding: 10px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
            button { margin-top: 10px; padding: 10px 20px; background-color: #28a745; color: white; border: none; border-radius: 4px; font-size: 15px; cursor: pointer; }
            .alert { padding: 12px; margin-top: 15px; border-radius: 4px; font-weight: bold; }
            .error { background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
            .success { background-color: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
            .table-container { width: 100%; overflow-x: auto; margin-top: 20px; background: #fff; border: 1px solid #dee2e6; border-radius: 4px; }
            table { width: 100%; border-collapse: collapse; white-space: nowrap; }
            th, td { border: 1px solid #dee2e6; padding: 10px; text-align: left; }
            th { background-color: #343a40; color: white; }
            tr:nth-child(even) { background-color: #f2f2f2; }
        </style>
    </head>
    <body>
        <h1>Consola de Consultas SQL</h1>
        <div class="user-badge">🟢 Entorno: Node.js (Pool)</div>

        <form method="POST" action="/">
            <label for="query"><strong>Ingresa tu sentencia SQL:</strong></label><br><br>
            <textarea name="query" placeholder="SELECT * FROM productos;">${sql || ''}</textarea><br>
            <button type="submit">Ejecutar Consulta Node.js</button>
        </form>

        ${errorSql ? `<div class="alert error">Error en MySQL: ${errorSql}</div>` : ''}
        ${esComandoDML ? `<div class="alert success">Consulta ejecutada correctamente (comando DML aplicado).</div>` : ''}

        ${resultados ? `
            <h2>Resultados (${resultados.length} filas)</h2>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>${columnas.map(col => `<th>${col}</th>`).join('')}</tr>
                    </thead>
                    <tbody>
                        ${resultados.map(fila => `
                            <tr>${columnas.map(col => `<td>${fila[col] !== null ? fila[col] : 'NULL'}</td>`).join('')}</tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        ` : ''}
    </body>
    </html>`;
}