const axios = require('axios');
const msal = require('@azure/msal-node');

// Configuración para autenticación con Azure AD (Microsoft Graph)
async function obtenerTokenMicrosoftGraph() {
    // Verificar si tenemos las credenciales de Azure AD
    if (!process.env.AZURE_TENANT_ID || !process.env.AZURE_CLIENT_ID || !process.env.AZURE_CLIENT_SECRET) {
        throw new Error('Faltan credenciales de Azure AD. Consulta SHAREPOINT-SETUP-GUIDE.md para configurar.');
    }

    const config = {
        auth: {
            clientId: process.env.AZURE_CLIENT_ID,
            authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
            clientSecret: process.env.AZURE_CLIENT_SECRET,
        }
    };

    const cca = new msal.ConfidentialClientApplication(config);

    const clientCredentialRequest = {
        scopes: ['https://graph.microsoft.com/.default'],
    };

    try {
        const response = await cca.acquireTokenByClientCredential(clientCredentialRequest);
        return response.accessToken;
    } catch (error) {
        console.error('Error obteniendo token de Microsoft Graph:', error);
        throw new Error('No se pudo autenticar con Microsoft Graph: ' + error.message);
    }
}

async function guardarEnSharePoint(datos) {
    try {
        console.log('=== INICIO: Guardando en SharePoint ===');
        console.log('Datos recibidos:', JSON.stringify(datos, null, 2));
        
        // Obtener token de acceso de Microsoft Graph
        const accessToken = await obtenerTokenMicrosoftGraph();
        
        // IDs de SharePoint
        const siteId = process.env.SHAREPOINT_SITE_ID;
        const listId = process.env.SHAREPOINT_LIST_ID;
        
        if (!siteId || !listId) {
            throw new Error('Falta SHAREPOINT_SITE_ID o SHAREPOINT_LIST_ID en .env');
        }
        
        // Verificar duplicados - buscar todas las evaluaciones del empleado y filtrar por año en código
        const añoActual = new Date().getFullYear();
        const filterUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items?$expand=fields&$filter=fields/CodigoEmpleado eq '${datos.codigoEmpleado}'`;
        
        console.log('Verificando duplicados para:', datos.codigoEmpleado, 'en año:', añoActual);
        
        // Verificación de duplicados con header especial para campos no indexados
        const checkResponse = await axios.get(filterUrl, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'Prefer': 'HonorNonIndexedQueriesWarningMayFailRandomly'
            }
        });
        
        if (checkResponse.data.value && checkResponse.data.value.length > 0) {
            // Filtrar por año en el código - verificar tanto FechaEvaluacion como Title
            const evaluacionesEsteAño = checkResponse.data.value.filter(item => {
                if (!item.fields) return false;
                
                // Verificar por FechaEvaluacion
                if (item.fields.FechaEvaluacion) {
                    const fechaEval = new Date(item.fields.FechaEvaluacion);
                    if (fechaEval.getFullYear() === añoActual) {
                        return true;
                    }
                }
                
                // Verificar por Title (formato: "Evaluación 2025 - Nombre")
                if (item.fields.Title && item.fields.Title.includes(`Evaluación ${añoActual}`)) {
                    return true;
                }
                
                return false;
            });
            
            if (evaluacionesEsteAño.length > 0) {
                const existente = evaluacionesEsteAño[0];
                console.log(`⚠️ DUPLICADO DETECTADO: Ya existe evaluación para ${datos.codigoEmpleado} en ${añoActual} (ID: ${existente.id})`);
                throw new Error(`Ya existe una evaluación para el empleado ${datos.nombreEmpleado} en el año ${añoActual}. No se permiten evaluaciones duplicadas en el mismo año.`);
            }
        }
        console.log('✓ No se encontraron duplicados - OK para guardar');
        
        // Calcular puntaje total
        const puntajeTotal = [
            datos.conocimientoPuesto, datos.confiabilidad, datos.entregaOportuna, datos.confidencialidad,
            datos.responsabilidad, datos.actitudServicio, datos.comunicacion, datos.innovacion,
            datos.disciplina, datos.trato, datos.utilizaEPP, datos.cuidaHerramientas
        ].reduce((sum, val) => sum + (parseInt(val) || 0), 0);
        
        console.log('Puntaje total calculado:', puntajeTotal);
        
        // Debug detallado de conversión
        console.log('\n=== CONVERSIÓN DE DATOS ===');
        console.log('conocimientoPuesto original:', datos.conocimientoPuesto, 'tipo:', typeof datos.conocimientoPuesto);
        console.log('parseInt(conocimientoPuesto):', parseInt(datos.conocimientoPuesto));
        console.log('Resultado final:', parseInt(datos.conocimientoPuesto) || 0);
        
        // Preparar datos para Microsoft Graph (usando nombres exactos de columnas SharePoint)
        const graphData = {
            fields: {
                // Campo obligatorio Title con año
                Title: datos.nombreEmpleado ? `Evaluación ${añoActual} - ${datos.nombreEmpleado}` : `Evaluación ${añoActual}`,
                
                // Datos del empleado
                CodigoEmpleado: datos.codigoEmpleado || '',
                NombreEmpleado: datos.nombreEmpleado || '',
                Departamento: datos.departamento || '',
                PuestoActual: datos.puestoActual || '',
                FechaIngreso: datos.fechaIngreso || '',
                NombreSupervisor: datos.nombreSupervisor || '',
                
                // 12 Factores de evaluación (todos son números)
                ConocimientoPuesto: parseInt(datos.conocimientoPuesto) || 0,
                Confiabilidad: parseInt(datos.confiabilidad) || 0,
                EntregaOportuna: parseInt(datos.entregaOportuna) || 0,
                Confidencialidad: parseInt(datos.confidencialidad) || 0,
                Responsabilidad: parseInt(datos.responsabilidad) || 0,
                ActitudServicio: parseInt(datos.actitudServicio) || 0,
                Comunicacion: parseInt(datos.comunicacion) || 0,
                Innovacion: parseInt(datos.innovacion) || 0,
                Disciplina: parseInt(datos.disciplina) || 0,
                Trato: parseInt(datos.trato) || 0,
                UtilizaEPP: parseInt(datos.utilizaEPP) || 0,
                CuidaHerramientas: parseInt(datos.cuidaHerramientas) || 0,
                
                // Puntaje total y observaciones
                PuntajeTotal: parseInt(datos.puntajeTotal) || puntajeTotal,
                Resumen: datos.resumen || '',
                AccionesCapacitacion: datos.accionesCapacitacion || '',
                
                // Fecha de evaluación (campo tipo Date)
                FechaEvaluacion: new Date().toISOString()
            }
        };
        
        console.log('Datos preparados para SharePoint:', JSON.stringify(graphData, null, 2));
        
        // Guardar en SharePoint usando Microsoft Graph API
        const graphUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items`;
        const response = await axios.post(graphUrl, graphData, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('✓ Evaluación guardada en SharePoint exitosamente - ID:', response.data.id);
        return {
            success: true,
            id: response.data.id,
            message: 'Evaluación guardada exitosamente en SharePoint'
        };
        
    } catch (error) {
        console.error('Error guardando en SharePoint:', error.response?.data || error.message);
        throw new Error('No se pudo guardar en SharePoint: ' + (error.response?.data?.error?.message || error.message));
    }
}

// Obtener evaluación existente por código de empleado
async function obtenerEvaluacion(codigoEmpleado) {
    try {
        console.log('=== BUSCANDO EVALUACIÓN EXISTENTE ===');
        console.log('Código empleado:', codigoEmpleado);
        
        const accessToken = await obtenerTokenMicrosoftGraph();
        const siteId = process.env.SHAREPOINT_SITE_ID;
        const listId = process.env.SHAREPOINT_LIST_ID;
        
        if (!siteId || !listId) {
            throw new Error('Falta SHAREPOINT_SITE_ID o SHAREPOINT_LIST_ID en .env');
        }
        
        const añoActual = new Date().getFullYear();
        const filterUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/items?$expand=fields&$filter=fields/CodigoEmpleado eq '${codigoEmpleado}'`;
        
        const response = await axios.get(filterUrl, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'Prefer': 'HonorNonIndexedQueriesWarningMayFailRandomly'
            }
        });
        
        if (response.data.value && response.data.value.length > 0) {
            // Filtrar por año actual
            const evaluacionesEsteAño = response.data.value.filter(item => {
                if (!item.fields) return false;
                
                if (item.fields.FechaEvaluacion) {
                    const fechaEval = new Date(item.fields.FechaEvaluacion);
                    if (fechaEval.getFullYear() === añoActual) return true;
                }
                
                if (item.fields.Title && item.fields.Title.includes(`Evaluación ${añoActual}`)) {
                    return true;
                }
                
                return false;
            });
            
            if (evaluacionesEsteAño.length > 0) {
                const item = evaluacionesEsteAño[0].fields;
                console.log('✓ Evaluación encontrada:', item.Title);
                
                // Convertir formato de SharePoint a formato del formulario
                return {
                    codigoEmpleado: item.CodigoEmpleado,
                    nombreEmpleado: item.NombreEmpleado,
                    fechaIngreso: item.FechaIngreso,
                    puestoActual: item.PuestoActual,
                    departamento: item.Departamento,
                    conocimientoPuesto: item.ConocimientoPuesto,
                    confiabilidad: item.Confiabilidad,
                    entregaOportuna: item.EntregaOportuna,
                    confidencialidad: item.Confidencialidad,
                    responsabilidad: item.Responsabilidad,
                    actitudServicio: item.ActitudServicio,
                    comunicacion: item.Comunicacion,
                    innovacion: item.Innovacion,
                    disciplina: item.Disciplina,
                    trato: item.Trato,
                    utilizaEPP: item.UtilizaEPP,
                    cuidaHerramientas: item.CuidaHerramientas,
                    puntajeTotal: item.PuntajeTotal,
                    resumen: item.Resumen,
                    accionesCapacitacion: item.AccionesCapacitacion,
                    nombreSupervisor: item.NombreSupervisor
                };
            }
        }
        
        console.log('No se encontró evaluación para este año');
        return null;
        
    } catch (error) {
        console.error('Error obteniendo evaluación:', error);
        throw error;
    }
}

module.exports = {
    guardarEnSharePoint,
    obtenerEvaluacion
};
