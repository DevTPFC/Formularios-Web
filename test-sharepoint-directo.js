require('dotenv').config();
const { guardarEnSharePoint } = require('./config/sharepoint');

const datosSimples = {
    codigoEmpleado: "TEST002",
    nombreEmpleado: "Prueba Simple",
    fechaIngreso: "20/12/2025",
    puestoActual: "CARGO_PRUEBA",
    departamento: "DEPTO_PRUEBA",
    conocimientoPuesto: 4,
    nombreSupervisor: "SUPERVISOR_PRUEBA",
    resumen: "RESUMEN_PRUEBA",
    accionesCapacitacion: "ACCIONES_PRUEBA"
};

console.log('=== TEST DIRECTO A SHAREPOINT ===');
console.log('Datos:', JSON.stringify(datosSimples, null, 2));

guardarEnSharePoint(datosSimples)
    .then(result => {
        console.log('\n✓ ÉXITO:', result);
    })
    .catch(error => {
        console.error('\n✗ ERROR:', error.message);
    });
