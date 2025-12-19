const express = require('express');
const router = express.Router();
const { getConnection } = require('../config/database');

// Buscar empleado por código
router.get('/:codigo', async (req, res) => {
    try {
        const { codigo } = req.params;
        console.log(`[${new Date().toISOString()}] Búsqueda de empleado: ${codigo}`);
        const pool = await getConnection();
        console.log(`[${new Date().toISOString()}] Conexión SQL obtenida`);
        
        const result = await pool.request()
            .input('codigo', codigo)
            .query(`
                SELECT 
                    EMPLEADO,
                    NOMBRE,
                    Cedu,
                    NOMINA,
                    Departamento,
                    Puesto,
                    CodigoSuperior,
                    NombreSuperior,
                    TipoPermiso,
                    FechaVencimiento,
                    SEXO,
                    CENTRO_COSTO,
                    [Cuenta Banco],
                    Salario,
                    PAIS,
                    Estado,
                    ASEGURADO,
                    FECHA_NACIMIENTO,
                    FECHA_INGRESO,
                    TELEFONO1,
                    E_MAIL,
                    DIRECCION_HAB 
                FROM tropical.dbo.Vw_Empleados_Activos_Detalle
                WHERE EMPLEADO = @codigo
            `);

        console.log(`[${new Date().toISOString()}] Consulta ejecutada, registros: ${result.recordset.length}`);

        if (result.recordset.length === 0) {
            console.log(`[${new Date().toISOString()}] Empleado ${codigo} no encontrado`);
            return res.status(404).json({ 
                success: false, 
                message: 'Empleado no encontrado' 
            });
        }

        console.log(`[${new Date().toISOString()}] Empleado encontrado: ${result.recordset[0].NOMBRE}`);
        res.json({
            success: true,
            data: result.recordset[0]
        });

    } catch (error) {
        console.error(`[${new Date().toISOString()}] ERROR buscando empleado:`, error.message);
        console.error('Stack:', error.stack);
        res.status(500).json({ 
            success: false, 
            message: 'Error al buscar empleado',
            error: error.message 
        });
    }
});

module.exports = router;
