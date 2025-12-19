# SOLUCIÓN: "Unsupported app only token"

## El Problema

SharePoint Online rechaza tokens de aplicación (app-only) con el error:
```
"Unsupported app only token."
```

Aunque los permisos están correctamente configurados en Azure AD, SharePoint Online requiere configuración adicional para permitir acceso sin usuario (app-only).

## Solución 1: Habilitar App-Only Policy (Recomendado)

### Pasos (Requiere Admin de SharePoint):

1. **Ve a SharePoint Admin Center**:
   - https://admin.microsoft.com/sharepoint

2. **Advanced > App Management > Access control**:
   - Ve a: Settings → Advanced settings
   - O usa este enlace directo: https://TUORGANIZACION-admin.sharepoint.com/_layouts/15/online/AdminHome.aspx#/accessControl

3. **Apps that don't use modern authentication**:
   - Selecciona: **"Allow apps to access SharePoint using app-only permissions"**
   - Guarda los cambios

4. **Espera 5-10 minutos** para que se propague

### Alternativa: Usar PowerShell

```powershell
# Instalar módulo (solo primera vez)
Install-Module -Name Microsoft.Online.SharePoint.PowerShell

# Conectar como admin
Connect-SPOService -Url https://tropicalparadise-admin.sharepoint.com

# Habilitar app-only policy
Set-SPOTenant -DisableCustomAppAuthentication $false

# Verificar
Get-SPOTenant | Select DisableCustomAppAuthentication
```

---

## Solución 2: Usar Microsoft Graph API en lugar de SharePoint REST API

En lugar de usar SharePoint REST API (`_api/web`), usar **Microsoft Graph API** que sí soporta app-only tokens nativamente.

### Ventajas:
- ✓ Funciona inmediatamente sin configuración adicional
- ✓ API más moderna y mejor documentada
- ✓ Mismo token de Azure AD

### Cambios necesarios:
```javascript
// En lugar de:
https://tropicalparadise.sharepoint.com/sites/Tropical/Rhh/_api/web/lists(guid'...')

// Usar:
https://graph.microsoft.com/v1.0/sites/{site-id}/lists/{list-id}
```

**¿Quieres que implemente la Solución 2 (Microsoft Graph)?**
Es la opción más rápida y no requiere permisos de admin adicionales.

---

## Decisión

- [ ] **Opción A**: Pedir al admin que habilite App-Only Policy (Solución 1)
- [ ] **Opción B**: Cambiar a Microsoft Graph API (Solución 2) - **Recomendado**

