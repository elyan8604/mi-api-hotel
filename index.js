const express = require('express');
const mysql = require('mysql2');
require('dotenv').config();

const app = express();

// Middleware para que el servidor entienda datos en formato JSON
app.use(express.json());

// 1. CONFIGURACIÓN DE LA CONEXIÓN A LA BASE DE DATOS
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '1063Pipe*', // Contraseña actualizada
    database: 'hotel_db'   // Nombre de la base de datos que creaste
});

// 2. CONEXIÓN Y MANEJO DE ERRORES
db.connect((err) => {
    if (err) {
        console.error('*** ERROR DE CONEXIÓN A MYSQL ***');
        console.error('Mensaje:', err.message);
        console.log('Asegúrate de que MySQL esté encendido en tu panel de control.');
        return;
    }
    console.log('--------------------------------------------------');
    console.log('¡Conectado exitosamente a la base de datos: hotel_db!');
    console.log('--------------------------------------------------');
});

// 3. RUTA DE BIENVENIDA
app.get('/', (req, res) => {
    res.send('API de Gestión de Hotel funcionando en el puerto 4000');
});

// --- 4. RUTAS DE LA API REST (HABITACIONES) ---

// [GET] /rooms : Ver todas las habitaciones
app.get('/rooms', (req, res) => {
    const sql = 'SELECT * FROM habitaciones';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Error al consultar' });
        res.json(results);
    });
});

// [GET] /rooms/:codigo : Ver una habitación específica por código
app.get('/rooms/:codigo', (req, res) => {
    const { codigo } = req.params;
    const sql = 'SELECT * FROM habitaciones WHERE codigo = ?';
    db.query(sql, [codigo], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error en el servidor' });
        if (result.length === 0) return res.status(404).json({ message: 'Habitación no encontrada' });
        res.json(result[0]);
    });
});

// [POST] /rooms : Crear una nueva habitación
app.post('/rooms', (req, res) => {
    const { numero, tipo, valor } = req.body;
    const sql = 'INSERT INTO habitaciones (numero, tipo, valor) VALUES (?, ?, ?)';
    db.query(sql, [numero, tipo, valor], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al insertar los datos' });
        res.status(201).json({ 
            message: 'Habitación creada con éxito', 
            id: result.insertId 
        });
    });
});

// [PATCH] /rooms/:codigo : Actualizar una habitación existente
app.patch('/rooms/:codigo', (req, res) => {
    const { codigo } = req.params;
    const { numero, tipo, valor } = req.body;
    const sql = 'UPDATE habitaciones SET numero = ?, tipo = ?, valor = ? WHERE codigo = ?';
    db.query(sql, [numero, tipo, valor, codigo], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al actualizar' });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'No se encontró la habitación' });
        res.json({ message: 'Habitación actualizada correctamente' });
    });
});

// [DELETE] /rooms/:codigo : Eliminar una habitación
app.delete('/rooms/:codigo', (req, res) => {
    const { codigo } = req.params;
    const sql = 'DELETE FROM habitaciones WHERE codigo = ?';
    db.query(sql, [codigo], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar' });
        if (result.affectedRows === 0) return res.status(404).json({ message: 'La habitación no existe' });
        res.json({ message: 'Habitación eliminada correctamente' });
    });
});

// 5. INICIAR EL SERVIDOR
const PORT = 4000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log('Presiona Ctrl + C para detener el servidor');
});