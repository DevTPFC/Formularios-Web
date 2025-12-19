const { guardarEnSharePoint } = require('./config/sharepoint');
require('dotenv').config();

async function testGuardarSharePoint() {
    console.log('\n=============================================');
    console.log('   PRUEBA DE GUARDADO EN SHAREPOINT');
    console.log('=============================================\n');

    // Datos de prueba
    const datosTest = {
        codigoEmpleado: 'TEST001',
        nombreEmpleado: 'Juan Pérez (Prueba)',
        departamento: 'Sistemas',
        puesto: 'Desarrollador',
        fechaIngreso: '2024-01-15',
        nombreSuperior: 'María González',
        
        // Factores (1-4)
        factor1: 4,
        factor2: 3,
        factor3: 4,
        factor4: 3,
        factor5: 4,
        factor6: 3,
        factor7: 4,
        factor8: 4,
        factor9: 3,
        factor10: 4,
        factor11: 3,
        factor12: 4,
        
        observaciones: 'Evaluación de prueba desde Microsoft Graph API'
    };

    try {
        console.log('Guardando evaluación de prueba...\n');
        const resultado = await guardarEnSharePoint(datosTest);
        
        console.log('\n=============================================');
        console.log('   ✓ PRUEBA EXITOSA');
        console.log('=============================================\n');
        console.log('ID del item creado:', resultado.id);
        console.log('Mensaje:', resultado.message);
        console.log('\nAhora puedes usar el formulario web.');
        console.log('=============================================\n');
        
    } catch (error) {
        console.log('\n=============================================');
        console.log('   ❌ ERROR EN LA PRUEBA');
        console.log('=============================================\n');
        console.error('Error:', error.message);
        console.log('\n=============================================\n');
    }
}

testGuardarSharePoint();
