const msal = require('@azure/msal-node');
const axios = require('axios');
require('dotenv').config();

async function testSharePoint() {
    console.log('\n=============================================');
    console.log('   DIAGNÓSTICO DETALLADO SHAREPOINT');
    console.log('=============================================\n');

    // Paso 1: Obtener token
    const config = {
        auth: {
            clientId: process.env.AZURE_CLIENT_ID,
            authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
            clientSecret: process.env.AZURE_CLIENT_SECRET,
        }
    };

    const cca = new msal.ConfidentialClientApplication(config);
    
    console.log('1. Obteniendo token...');
    const tokenResponse = await cca.acquireTokenByClientCredential({
        scopes: ['https://tropicalparadise.sharepoint.com/.default'],
    });
    
    console.log('   ✓ Token obtenido');
    console.log('   Expira en:', new Date(tokenResponse.expiresOn).toLocaleString());
    
    // Decodificar token para ver los claims
    const tokenParts = tokenResponse.accessToken.split('.');
    const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
    console.log('\n2. Información del token:');
    console.log('   App ID:', payload.appid);
    console.log('   Roles:', payload.roles || 'No roles found');
    console.log('   Scopes:', payload.scp || 'No scopes (Application permissions)');
    
    // Paso 2: Probar diferentes endpoints
    const tests = [
        {
            name: 'Sitio raíz',
            url: 'https://tropicalparadise.sharepoint.com/_api/web'
        },
        {
            name: 'Subsitio Tropical',
            url: 'https://tropicalparadise.sharepoint.com/sites/Tropical/_api/web'
        },
        {
            name: 'Subsitio Rhh',
            url: 'https://tropicalparadise.sharepoint.com/sites/Tropical/Rhh/_api/web'
        }
    ];

    console.log('\n3. Probando acceso a diferentes sitios:\n');

    for (const test of tests) {
        try {
            const response = await axios.get(test.url, {
                headers: {
                    'Authorization': `Bearer ${tokenResponse.accessToken}`,
                    'Accept': 'application/json;odata=verbose'
                }
            });
            console.log(`   ✓ ${test.name}: ACCESO OK`);
            console.log(`     Título: ${response.data.d.Title}`);
        } catch (error) {
            console.log(`   ✗ ${test.name}: ${error.response?.status || error.message}`);
            if (error.response?.data) {
                console.log(`     Error: ${JSON.stringify(error.response.data).substring(0, 100)}`);
            }
        }
    }

    console.log('\n=============================================\n');
}

testSharePoint().catch(err => {
    console.error('\n❌ Error:', err.message);
    console.error(err);
});
