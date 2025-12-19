# GUÍA: Configurar Aplicación Azure AD para SharePoint

## PASO 1: Registrar Aplicación en Azure AD

1. Ve a https://portal.azure.com
2. Busca y abre **"Azure Active Directory"** o **"Microsoft Entra ID"**
3. En el menú izquierdo, haz clic en **"App registrations"** (Registros de aplicaciones)
4. Haz clic en **"+ New registration"** (Nuevo registro)

### Configuración del Registro:
- **Name**: Formularios-Web-SharePoint
- **Supported account types**: Accounts in this organizational directory only
- **Redirect URI**: No configurar por ahora
- Haz clic en **"Register"**

## PASO 2: Obtener Credenciales

Después de registrar, verás:

- **Application (client) ID**: `XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`
- **Directory (tenant) ID**: `XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX`

**¡GUÁRDALOS!** Los necesitarás.

## PASO 3: Crear Client Secret

1. En tu aplicación registrada, ve a **"Certificates & secrets"** (Certificados y secretos)
2. Haz clic en **"+ New client secret"** (Nuevo secreto de cliente)
3. **Description**: FormulariosWebSecret
4. **Expires**: 24 months (o el máximo disponible)
5. Haz clic en **"Add"**
6. **¡IMPORTANTE!** Copia el **"Value"** inmediatamente. No podrás verlo después.

## PASO 4: Configurar Permisos API

1. En tu aplicación, ve a **"API permissions"** (Permisos de API)
2. Haz clic en **"+ Add a permission"** (Agregar un permiso)
3. Selecciona **"SharePoint"**
4. Selecciona **"Application permissions"** (no Delegated)
5. Marca las siguientes:
   - `Sites.ReadWrite.All`
   - `Sites.Manage.All`
6. Haz clic en **"Add permissions"**
7. **¡CRÍTICO!** Haz clic en **"Grant admin consent for [Tu Organización]"**
   - Necesitas ser administrador o pedirle a un admin que lo haga

## PASO 5: Actualizar archivo .env

Agrega estas líneas a tu archivo `.env`:

```
# Azure AD Application
AZURE_TENANT_ID=tu-tenant-id-aqui
AZURE_CLIENT_ID=tu-client-id-aqui
AZURE_CLIENT_SECRET=tu-client-secret-aqui
SHAREPOINT_SITE_URL=https://tropicalparadise.sharepoint.com/sites/Tropical/Rhh
```

## PASO 6: Probar Conexión

Una vez configurado, ejecuta:
```bash
npm start
```

Y prueba guardar una evaluación.

---

## ALTERNATIVA RÁPIDA (Para pruebas inmediatas)

Si no puedes configurar Azure AD ahora mismo, puedo:

1. **Guardar temporalmente en SQL Server** (ya está listo)
2. **Exportar a SharePoint posteriormente** con un script de migración

¿Qué prefieres?
- [ ] Configurar Azure AD ahora (10-15 minutos)
- [ ] Usar SQL Server temporalmente y migrar después
