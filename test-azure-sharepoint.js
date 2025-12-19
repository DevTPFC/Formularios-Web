const msal = require('@azure/msal-node');
const axios = require('axios');
require('dotenv').config();

async function probarConexionSharePoint() {
    console.log('\n============================================');
    console.log('   PROBANDO CONEXIÓN SHAREPOINT CON AZURE AD');
    console.log('============================================\n');

    try {
        // 1. Verificar credenciales
        console.log('1. Verificando credenciales...');
        console.log(`   TENANT_ID: ${process.env.AZURE_TENANT_ID ? '✓' : '✗'}`);
        console.log(`   CLIENT_ID: ${process.env.AZURE_CLIENT_ID ? '✓' : '✗'}`);
        console.log(`   CLIENT_SECRET: ${process.env.AZURE_CLIENT_SECRET ? '✓' : '✗'}`);
        
        if (!process.env.AZURE_TENANT_ID || !process.env.AZURE_CLIENT_ID || !process.env.AZURE_CLIENT_SECRET) {
            throw new Error('Faltan credenciales en .env');
        }

        // 2. Obtener token de Azure AD
        console.log('\n2. Obteniendo token de Azure AD...');
        
        const config = {
            auth: {
                clientId: process.env.AZURE_CLIENT_ID,
                authority: `https://login.microsoftonline.com/${process.env.AZURE_TENANT_ID}`,
                clientSecret: process.env.AZURE_CLIENT_SECRET,
            }
        };

        const cca = new msal.ConfidentialClientApplication(config);

        const clientCredentialRequest = {
            scopes: ['https://tropicalparadise.sharepoint.com/.default'],
        };

        const response = await cca.acquireTokenByClientCredential(clientCredentialRequest);
        console.log('   ✓ Token obtenido exitosamente');

        // 3. Probar acceso a SharePoint
        console.log('\n3. Probando acceso a SharePoint...');
        
        const siteUrl = process.env.SHAREPOINT_SITE_URL;
        const listId = process.env.SHAREPOINT_LIST_ID;
        
        const listInfoUrl = `${siteUrl}/_api/web/lists(guid'${listId}')`;
        
        const listInfo = await axios.get(listInfoUrl, {
            headers: {
                'Authorization': `Bearer ${response.accessToken}`,
                'Accept': 'application/json;odata=verbose'
            }
        });

        console.log('   ✓ Conexión exitosa a SharePoint');
        console.log(`   Lista: ${listInfo.data.d.Title}`);
        console.log(`   Items: ${listInfo.data.d.ItemCount}`);

        // 4. Intentar crear un item de prueba
        console.log('\n4. Probando escritura en SharePoint...');
        
        const itemType = listInfo.data.d.ListItemEntityTypeFullName;
        
        const testItem = {
            __metadata: { type: itemType },
            Title: 'TEST - Conexión desde Node.js - ' + new Date().toLocaleString('es-ES'),
            CodigoEmpleado: 'TEST',
            NombreEmpleado: 'Prueba de Conexión',
            PuntajeTotal: 0
        };

        const createUrl = `${siteUrl}/_api/web/lists(guid'${listId}')/items`;
        
        const createResponse = await axios.post(createUrl, testItem, {
            headers: {
                'Authorization': `Bearer ${response.accessToken}`,
                'Accept': 'application/json;odata=verbose',
                'Content-Type': 'application/json;odata=verbose'
            }
        });

        console.log('   ✓ Item de prueba creado exitosamente');
        console.log(`   ID: ${createResponse.data.d.Id}`);

        console.log('\n============================================');
        console.log('   🎉 ¡SHAREPOINT CONFIGURADO CORRECTAMENTE!');
        console.log('============================================\n');
        console.log('✓ Autenticación Azure AD: FUNCIONA');
        console.log('✓ Lectura de SharePoint: FUNCIONA');
        console.log('✓ Escritura en SharePoint: FUNCIONA');
        console.log('\n👉 Ahora puedes usar el formulario para guardar evaluaciones\n');

    } catch (error) {
        console.log('\n============================================');
        console.log('   ❌ ERROR EN LA CONFIGURACIÓN');
        console.log('============================================\n');
        
        if (error.response) {
            console.log('Error HTTP:', error.response.status);
            console.log('Mensaje:', error.response.data?.error?.message || error.message);
            
            if (error.response.status === 401) {
                console.log('\n⚠️  Error de autenticación. Verifica:');
                console.log('   1. Los permisos API están configurados (Sites.ReadWrite.All)');
                console.log('   2. El admin consent fue otorgado');
                console.log('   3. Las credenciales en .env son correctas');
            } else if (error.response.status === 403) {
                console.log('\n⚠️  Error de permisos. Verifica:');
                console.log('   1. El "Grant admin consent" fue aprobado');
                console.log('   2. Los permisos Application (no Delegated) están activos');
            }
        } else {
            console.log('Error:', error.message);
        }
        
        console.log('\n');
    }
}

probarConexionSharePoint();
