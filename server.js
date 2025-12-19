const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Rutas API
const empleadosRoutes = require('./routes/empleados');
const evaluacionesRoutes = require('./routes/evaluaciones');

app.use('/api/empleados', empleadosRoutes);
app.use('/api/evaluaciones', evaluacionesRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Iniciar servidor en todas las interfaces de red (accesible desde LAN)
const server = app.listen(PORT, '0.0.0.0', () => {
    const os = require('os');
    const interfaces = os.networkInterfaces();
    const addresses = [];
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push(iface.address);
            }
        }
    }
    
    console.log('\n==============================================');
    console.log('   SERVIDOR INICIADO CORRECTAMENTE');
    console.log('==============================================');
    console.log(`Puerto: ${PORT}`);
    console.log(`\nAcceso local:`);
    console.log(`  http://localhost:${PORT}`);
    if (addresses.length > 0) {
        console.log(`\nAcceso desde la red (LAN):`);
        addresses.forEach(addr => {
            console.log(`  http://${addr}:${PORT}`);
        });
    }
    console.log('==============================================\n');
});

// Manejo de cierre graceful
process.on('SIGTERM', () => {
    console.log('\nSIGTERM recibido. Cerrando servidor...');
    server.close(() => {
        console.log('Servidor cerrado correctamente');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n\nSIGINT recibido. Cerrando servidor...');
    server.close(() => {
        console.log('Servidor cerrado correctamente');
        process.exit(0);
    });
});
