const express = require('express');
const router = express.Router();
const { guardarEnSharePoint } = require('../config/sharepoint');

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
