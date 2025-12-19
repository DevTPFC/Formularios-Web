const msal = require('@azure/msal-node');
const axios = require('axios');
require('dotenv').config();

async function getSiteId() {
    console.log('\n=============================================');
    console.log('   OBTENIENDO SITE ID DE SHAREPOINT');
    console.log('=============================================\n');

    // Configurar MSAL para Microsoft Graph
    const config = {
        auth: {
            clientId: process.env.AZURE_CLIENT_ID,
            authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
            clientSecret: process.env.AZURE_CLIENT_SECRET,
        }
    };

    const cca = new msal.ConfidentialClientApplication(config);
    
    console.log('1. Obteniendo token para Microsoft Graph...');
    const tokenResponse = await cca.acquireTokenByClientCredential({
        scopes: ['https://graph.microsoft.com/.default'],
    });
    
    console.log('   ✓ Token obtenido\n');
    
    // Obtener información del sitio
    // URL del sitio: https://tropicalparadise.sharepoint.com/sites/Tropical/Rhh
    const hostname = 'tropicalparadise.sharepoint.com';
    const sitePath = '/sites/Tropical/Rhh';
    
    console.log('2. Buscando información del sitio...');
    console.log(`   Hostname: ${hostname}`);
    console.log(`   Site Path: ${sitePath}\n`);
    
    try {
        const siteUrl = `https://graph.microsoft.com/v1.0/sites/${hostname}:${sitePath}`;
        const response = await axios.get(siteUrl, {
            headers: {
                'Authorization': `Bearer ${tokenResponse.accessToken}`,
            }
        });
        
        console.log('✓ Sitio encontrado:\n');
        console.log(`   Site ID: ${response.data.id}`);
        console.log(`   Name: ${response.data.name}`);
        console.log(`   Display Name: ${response.data.displayName}`);
        console.log(`   Web URL: ${response.data.webUrl}`);
        
        console.log('\n3. Buscando lista...');
        const listId = process.env.SHAREPOINT_LIST_ID;
        
        const listUrl = `https://graph.microsoft.com/v1.0/sites/${response.data.id}/lists/${listId}`;
        const listResponse = await axios.get(listUrl, {
            headers: {
                'Authorization': `Bearer ${tokenResponse.accessToken}`,
            }
        });
        
        console.log('✓ Lista encontrada:\n');
        console.log(`   List Name: ${listResponse.data.displayName}`);
        console.log(`   List ID: ${listResponse.data.id}`);
        
        console.log('\n=============================================');
        console.log('   ✓ CONFIGURACIÓN CORRECTA');
        console.log('=============================================\n');
        console.log('Agrega esto a tu archivo .env:\n');
        console.log(`SHAREPOINT_SITE_ID=${response.data.id}`);
        console.log('\n=============================================\n');
        
        return response.data.id;
        
    } catch (error) {
        console.error('\n❌ Error:', error.response?.status, error.response?.statusText);
        if (error.response?.data) {
            console.error('Detalles:', JSON.stringify(error.response.data, null, 2));
        }
        throw error;
    }
}

getSiteId().catch(err => {
    console.error('\n❌ Error general:', err.message);
});
