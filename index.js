const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));

// Conexión MySQL
const connection = mysql.createConnection({
    host: 'mysql-maestro',
    port: 3306,
    user: 'root',
    password: 'password',
    database: 'base_empleados'
});


// =========================
// MOSTRAR TODOS
// =========================

app.get('/', (req, res) => {

    connection.query('SELECT * FROM personal', (error, results) => {

        if (error) {
            res.send('Error en la base de datos');
            return;
        }

        let html = `
        <html>

        <head>

            <title>CRUD Empleados</title>

            <style>

                body{
                    font-family: Arial;
                    background: #f4f4f4;
                    padding: 30px;
                }

                h1{
                    text-align:center;
                    color:#333;
                }

                table{
                    width:100%;
                    border-collapse: collapse;
                    background:white;
                    box-shadow:0px 0px 10px rgba(0,0,0,0.2);
                }

                th, td{
                    border:1px solid #ccc;
                    padding:10px;
                    text-align:center;
                }

                th{
                    background:#007BFF;
                    color:white;
                }

                form{
                    margin:20px 0;
                    background:white;
                    padding:20px;
                    box-shadow:0px 0px 10px rgba(0,0,0,0.1);
                }

                input{
                    padding:8px;
                    margin:5px;
                }

                button{
                    padding:10px;
                    background:#007BFF;
                    color:white;
                    border:none;
                    cursor:pointer;
                }

                button:hover{
                    background:#0056b3;
                }

                .eliminar{
                    color:red;
                    text-decoration:none;
                    font-weight:bold;
                }

                .volver{
                    display:block;
                    margin-top:20px;
                    text-align:center;
                    text-decoration:none;
                    color:#007BFF;
                }

            </style>

        </head>

        <body>

        <h1>CRUD EMPLEADOS</h1>


        <form action="/agregar" method="POST">

            <h2>Agregar Empleado</h2>

            <input type="text" name="nombre" placeholder="Nombre" required>

            <input type="text" name="cargo" placeholder="Cargo" required>

            <input type="number" step="0.01" name="sueldo" placeholder="Sueldo" required>

            <button type="submit">Agregar</button>

        </form>


        <form action="/buscar" method="GET">

            <h2>Buscar por ID</h2>

            <input type="number" name="id" placeholder="ID" required>

            <button type="submit">Buscar</button>

        </form>


        <table>

            <tr>
        `;

        // Encabezados dinámicos
        Object.keys(results[0]).forEach(col => {
            html += `<th>${col}</th>`;
        });

        html += `<th>Eliminar</th></tr>`;

        // Filas
        results.forEach(row => {

            html += `<tr>`;

            Object.values(row).forEach(value => {
                html += `<td>${value}</td>`;
            });

            html += `
                <td>
                    <a class="eliminar" href="/eliminar/${row.id}">
                        Eliminar
                    </a>
                </td>
            `;

            html += `</tr>`;
        });

        html += `
            </table>

        </body>

        </html>
        `;

        res.send(html);

    });

});


// =========================
// AGREGAR
// =========================

app.post('/agregar', (req, res) => {

    const { nombre, cargo, sueldo } = req.body;

    const sql = `
        INSERT INTO personal(nombre, cargo, sueldo)
        VALUES (?, ?, ?)
    `;

    connection.query(sql, [nombre, cargo, sueldo], (error) => {

        if (error) {
            console.log(error);
            res.send('Error al agregar');
            return;
        }

        res.redirect('/');
    });

});


// =========================
// BUSCAR POR ID
// =========================

app.get('/buscar', (req, res) => {

    const id = req.query.id;

    const sql = `
        SELECT * FROM personal
        WHERE id = ?
    `;

    connection.query(sql, [id], (error, results) => {

        if (error) {
            res.send('Error al buscar');
            return;
        }

        let html = `
        <html>

        <head>

            <title>Resultado Búsqueda</title>

            <style>

                body{
                    font-family: Arial;
                    background:#f4f4f4;
                    padding:30px;
                }

                h1{
                    text-align:center;
                }

                table{
                    width:60%;
                    margin:auto;
                    border-collapse: collapse;
                    background:white;
                    box-shadow:0px 0px 10px rgba(0,0,0,0.2);
                }

                th, td{
                    border:1px solid #ccc;
                    padding:12px;
                    text-align:center;
                }

                th{
                    background:#007BFF;
                    color:white;
                }

                .volver{
                    display:block;
                    text-align:center;
                    margin-top:20px;
                    text-decoration:none;
                    color:#007BFF;
                }

            </style>

        </head>

        <body>

        <h1>Resultado de la Búsqueda</h1>
        `;

        if(results.length > 0){

            html += `<table><tr>`;

            Object.keys(results[0]).forEach(col => {
                html += `<th>${col}</th>`;
            });

            html += `</tr>`;

            results.forEach(row => {

                html += `<tr>`;

                Object.values(row).forEach(value => {
                    html += `<td>${value}</td>`;
                });

                html += `</tr>`;
            });

            html += `</table>`;

        } else {

            html += `
                <h2 style="text-align:center;">
                    Empleado no encontrado
                </h2>
            `;
        }

        html += `
            <a class="volver" href="/">Volver</a>
        </body>

        </html>
        `;

        res.send(html);

    });

});


// =========================
// ELIMINAR
// =========================

app.get('/eliminar/:id', (req, res) => {

    const id = req.params.id;

    const sql = `
        DELETE FROM personal
        WHERE id = ?
    `;

    connection.query(sql, [id], (error) => {

        if (error) {
            res.send('Error al eliminar');
            return;
        }

        res.redirect('/');
    });

});


// =========================
// INICIAR SERVIDOR
// =========================

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});