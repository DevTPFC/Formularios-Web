// Script de prueba para verificar envío de datos
const axios = require('axios');

const datosTest = {
    codigoEmpleado: "TEST001",
    nombreEmpleado: "Juan Pérez Test",
    fechaIngreso: "01/01/2024",
    puestoActual: "Gerente de Pruebas",
    departamento: "IT",
    conocimientoPuesto: 4,
    confiabilidad: 3,
    entregaOportuna: 4,
    confidencialidad: 3,
    responsabilidad: 4,
    actitudServicio: 3,
    comunicacion: 4,
    innovacion: 3,
    disciplina: 4,
    trato: 3,
    utilizaEPP: 4,
    cuidaHerramientas: 3,
    puntajeTotal: 42,
    resumen: "Excelente desempeño en periodo de prueba",
    accionesCapacitacion: "Capacitación en liderazgo",
    nombreSupervisor: "María García"
};

console.log('=== ENVIANDO DATOS DE PRUEBA ===');
console.log('Datos a enviar:', JSON.stringify(datosTest, null, 2));

axios.post('http://localhost:3000/api/evaluaciones', datosTest, {
    headers: {
        'Content-Type': 'application/json'
    }
})
.then(response => {
    console.log('\n✓ ÉXITO - Respuesta del servidor:');
    console.log(JSON.stringify(response.data, null, 2));
})
.catch(error => {
    console.error('\n✗ ERROR:');
    if (error.response) {
        console.error('Status:', error.response.status);
        console.error('Datos:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
        console.error('No se recibió respuesta del servidor');
        console.error('Request:', error.request);
    } else {
        console.error('Error configurando la petición:', error.message);
    }
    console.error('\nStack:', error.stack);
});
