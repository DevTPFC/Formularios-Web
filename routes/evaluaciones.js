const express = require('express');
const router = express.Router();
const { guardarEnSharePoint, obtenerEvaluacion } = require('../config/sharepoint');

// Obtener evaluación existente por código de empleado
router.get('/:codigoEmpleado', async (req, res) => {
    try {
        const { codigoEmpleado } = req.params;
        
        console.log('\n=== BUSCANDO EVALUACIÓN EXISTENTE ===');
        console.log('Código empleado:', codigoEmpleado);
        
        const evaluacion = await obtenerEvaluacion(codigoEmpleado);
        
        if (evaluacion) {
            res.json({
                success: true,
                message: 'Evaluación encontrada',
                data: evaluacion
            });
        } else {
            res.json({
                success: false,
                message: 'No se encontró evaluación para este empleado en el año actual'
            });
        }
    } catch (error) {
        console.error('Error buscando evaluación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al buscar evaluación: ' + error.message
        });
    }
});

// Guardar evaluación
router.post('/', async (req, res) => {
    try {
        const evaluacion = req.body;
        
        console.log('\n=== DATOS RECIBIDOS EN EL ENDPOINT ===');
        console.log('conocimientoPuesto:', evaluacion.conocimientoPuesto, 'Tipo:', typeof evaluacion.conocimientoPuesto);
        console.log('puestoActual:', evaluacion.puestoActual);
        console.log('nombreSupervisor:', evaluacion.nombreSupervisor);
        console.log('JSON completo:', JSON.stringify(evaluacion, null, 2));
        
        // Validar datos requeridos
        if (!evaluacion.codigoEmpleado || !evaluacion.nombreEmpleado) {
            return res.status(400).json({
                success: false,
                message: 'Faltan datos requeridos (código y nombre de empleado)'
            });
        }

        console.log('Guardando evaluación en SharePoint...');
        
        // Guardar directamente en SharePoint
        const result = await guardarEnSharePoint(evaluacion);

        res.json({
            success: true,
            message: 'Evaluación guardada exitosamente en SharePoint',
            data: result
        });

    } catch (error) {
        console.error('Error guardando evaluación:', error);
        
        // Mensajes de error más específicos
        let mensaje = error.message;
        
        // Si es un error de duplicado, usar el mensaje tal cual
        if (error.message.includes('Ya existe una evaluación')) {
            return res.status(409).json({ // 409 Conflict
                success: false,
                message: error.message
            });
        }
        
        if (error.message.includes('Azure AD') || error.message.includes('no configurado')) {
            mensaje = 'SharePoint no está configurado correctamente. Consulte con el administrador.';
        } else if (error.message.includes('aut')) {
            mensaje = 'Error de autenticación con SharePoint';
        }
        
        res.status(500).json({
            success: false,
            message: mensaje,
            error: error.message,
            ayuda: 'Consulte el archivo SHAREPOINT-SETUP-GUIDE.md para configurar Azure AD'
        });
    }
});

module.exports = router;
