const msal = require('@azure/msal-node');
const axios = require('axios');
require('dotenv').config();

async function getListColumns() {
    console.log('\n=============================================');
    console.log('   COLUMNAS DE LA LISTA SHAREPOINT');
    console.log('=============================================\n');

    // Obtener token para Microsoft Graph
    const config = {
        auth: {
            clientId: process.env.AZURE_CLIENT_ID,
            authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
            clientSecret: process.env.AZURE_CLIENT_SECRET,
        }
    };

    const cca = new msal.ConfidentialClientApplication(config);
    
    const tokenResponse = await cca.acquireTokenByClientCredential({
        scopes: ['https://graph.microsoft.com/.default'],
    });
    
    const siteId = process.env.SHAREPOINT_SITE_ID;
    const listId = process.env.SHAREPOINT_LIST_ID;
    
    // Obtener columnas de la lista
    const columnsUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/lists/${listId}/columns`;
    
    const response = await axios.get(columnsUrl, {
        headers: {
            'Authorization': `Bearer ${tokenResponse.accessToken}`,
        }
    });
    
    console.log('Columnas disponibles en la lista:\n');
    response.data.value
        .filter(col => !col.readOnly && !col.hidden)
        .forEach(col => {
            console.log(`  - ${col.name} (${col.displayName})`);
        });
    
    console.log('\n=============================================\n');
}

getListColumns().catch(err => {
    console.error('Error:', err.message);
});
