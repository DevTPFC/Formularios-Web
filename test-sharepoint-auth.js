const axios = require('axios');

async function testSharePointAuth() {
    console.log('\n=== PROBANDO AUTENTICACIÓN SHAREPOINT ===\n');
    
    const username = 'PowerApps@tropicalparadisefruits.com';
    const password = 'Z#238752661444uz';
    
    // Intentar autenticación básica a SharePoint
    const siteUrl = 'https://tropicalparadise.sharepoint.com/sites/Tropical/Rhh';
    const listId = 'd56226e8-c0d8-4183-8bcb-7042b96c2709';
    
    try {
        console.log('1. Intentando autenticación con usuario/contraseña...');
        
        // Crear autenticación básica
        const auth = Buffer.from(`${username}:${password}`).toString('base64');
        
        const response = await axios.get(
            `${siteUrl}/_api/web/lists(guid'${listId}')/items?$top=1`,
            {
                headers: {
                    'Authorization': `Basic ${auth}`,
                    'Accept': 'application/json;odata=verbose'
                }
            }
        );
        
        console.log('✓ Autenticación exitosa!');
        console.log('Items en la lista:', response.data.d.results.length);
        
    } catch (error) {
        console.log('✗ Autenticación fallida');
        console.log('Error:', error.response?.status, error.response?.statusText);
        
        if (error.response?.status === 401) {
            console.log('\n⚠️  La autenticación básica está bloqueada.');
            console.log('Soluciones posibles:');
            console.log('1. Registrar una aplicación en Azure AD');
            console.log('2. Usar SharePoint App-Only con certificado');
            console.log('3. Habilitar "Legacy Authentication" en SharePoint (no recomendado)');
        }
    }
}

testSharePointAuth();
