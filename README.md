# Sistema de Formularios Web - Tropical Paradise Fruits Co.

Sistema web para la gestión de formularios de la empresa, con integración a SQL Server y SharePoint.

## 📋 Características

- ✅ Menú de navegación por departamentos
- ✅ Formulario de Evaluación de Periodo de Prueba (RH)
- ✅ Consulta automática de datos de empleados desde SQL Server
- ✅ Guardado automático en SharePoint
- ✅ Función de impresión profesional
- ✅ Diseño responsive y profesional
- ✅ Cálculo automático de puntajes

## 🚀 Instalación

### Requisitos Previos

- Node.js (v14 o superior)
- SQL Server con acceso a la base de datos `tropical`
- Cuenta de SharePoint con permisos de escritura

### Pasos de Instalación

1. **Clonar o descargar el proyecto**

2. **Instalar dependencias**
   ```powershell
   npm install
   ```

3. **Configurar variables de entorno**
   
   Copiar el archivo `.env.example` a `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```

   Editar el archivo `.env` con tus credenciales:
   ```env
   # Configuración SQL Server
   DB_USER=tu_usuario
   DB_PASSWORD=tu_contraseña
   DB_SERVER=tu_servidor
   DB_DATABASE=tropical
   DB_PORT=1433

   # Configuración SharePoint
   TENANT_ID=tu_tenant_id
   CLIENT_ID=tu_client_id
   CLIENT_SECRET=tu_client_secret
   SHAREPOINT_SITE_ID=tu_site_id
   SHAREPOINT_LIST_ID=tu_list_id

   # Servidor
   PORT=3000
   ```

## 🔧 Configuración de SharePoint

### Crear Lista en SharePoint

1. Ir a tu sitio de SharePoint
2. Crear una nueva lista llamada "Evaluaciones Periodo Prueba"
3. Agregar las siguientes columnas:

   | Nombre Columna          | Tipo           |
   |------------------------|----------------|
   | CodigoEmpleado         | Texto          |
   | NombreEmpleado         | Texto          |
   | FechaIngreso           | Texto          |
   | PuestoActual           | Texto          |
   | Departamento           | Texto          |
   | ConocimientoPuesto     | Número         |
   | Confiabilidad          | Número         |
   | EntregaOportuna        | Número         |
   | Confidencialidad       | Número         |
   | Responsabilidad        | Número         |
   | ActitudServicio        | Número         |
   | Comunicacion           | Número         |
   | Innovacion             | Número         |
   | Disciplina             | Número         |
   | Trato                  | Número         |
   | UtilizaEPP             | Número         |
   | CuidaHerramientas      | Número         |
   | PuntajeTotal           | Número         |
   | Resumen                | Texto multilínea |
   | AccionesCapacitacion   | Texto multilínea |
   | FechaEvaluacion        | Fecha y hora   |
   | NombreSupervisor       | Texto          |

### Registrar Aplicación en Azure AD

1. Ir a [Azure Portal](https://portal.azure.com)
2. Azure Active Directory > App registrations > New registration
3. Nombre: "Tropical Formularios Web"
4. Guardar el Application (client) ID y Directory (tenant) ID
5. Ir a "Certificates & secrets" > "New client secret"
6. Guardar el valor del secreto generado
7. Ir a "API permissions" > "Add a permission" > "Microsoft Graph"
8. Agregar permisos:
   - Sites.ReadWrite.All (Application)
9. Hacer clic en "Grant admin consent"

### Obtener IDs de SharePoint

```powershell
# Instalar Microsoft Graph PowerShell
Install-Module Microsoft.Graph -Scope CurrentUser

# Conectar
Connect-MgGraph -Scopes "Sites.Read.All"

# Obtener Site ID
Get-MgSite -Search "tu-sitio"

# Obtener List ID (reemplazar {site-id})
Get-MgSiteList -SiteId "{site-id}"
```

## 📊 Configuración de SQL Server

Asegúrate de que la vista `Vw_Empleados_Activos_Detalle` exista en la base de datos `tropical`:

```sql
-- Verificar la vista
SELECT TOP 1 * FROM tropical.dbo.Vw_Empleados_Activos_Detalle
```

La vista debe contener las siguientes columnas:
- EMPLEADO
- NOMBRE
- Cedu
- NOMINA
- Departamento
- Puesto
- TipoPermiso
- FechaVencimiento
- SEXO
- CENTRO_COSTO
- [Cuenta Banco]
- Salario
- PAIS
- Estado
- ASEGURADO
- FECHA_NACIMIENTO
- FECHA_INGRESO
- TELEFONO1
- E_MAIL
- DIRECCION_HAB

## 🎯 Uso

### Iniciar el Servidor

```powershell
# Modo desarrollo (con auto-reload)
npm run dev

# Modo producción
npm start
```

El servidor iniciará en `http://localhost:3000`

### Usar el Formulario

1. Abrir el navegador en `http://localhost:3000`
2. Seleccionar "Recursos Humanos" > "Evaluación Periodo de Prueba"
3. Ingresar el código de empleado y hacer clic en "Buscar"
4. Completar la evaluación con puntajes del 1 al 4
5. Llenar el resumen y acciones de capacitación
6. Hacer clic en "Guardar en SharePoint" para guardar
7. Usar "Imprimir" para generar un PDF o imprimir

## 📁 Estructura del Proyecto

```
Formularios-Web/
├── config/
│   ├── database.js          # Configuración SQL Server
│   └── sharepoint.js        # Configuración SharePoint
├── routes/
│   ├── empleados.js         # Rutas API empleados
│   └── evaluaciones.js      # Rutas API evaluaciones
├── public/
│   ├── css/
│   │   ├── styles.css       # Estilos generales
│   │   └── evaluacion.css   # Estilos formulario
│   ├── js/
│   │   └── evaluacion.js    # Lógica del formulario
│   ├── rh/
│   │   └── evaluacion-periodo-prueba.html
│   └── index.html           # Página principal
├── .env                     # Variables de entorno (no incluir en git)
├── .env.example             # Ejemplo de configuración
├── .gitignore
├── package.json
├── server.js                # Servidor Express
└── README.md
```

## 🔐 Seguridad

- ❌ **NUNCA** subir el archivo `.env` al repositorio
- ✅ Usar variables de entorno para credenciales sensibles
- ✅ Mantener actualizadas las dependencias de npm
- ✅ Usar HTTPS en producción

## 🐛 Solución de Problemas

### Error de conexión a SQL Server

```
Error: Login failed for user
```
**Solución**: Verificar credenciales en `.env` y que el usuario tenga permisos de lectura en la vista.

### Error de SharePoint

```
Error: Access denied
```
**Solución**: Verificar que la aplicación de Azure AD tenga los permisos correctos y que se haya otorgado el consentimiento de administrador.

### Puerto en uso

```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solución**: Cambiar el puerto en `.env` o cerrar la aplicación que está usando el puerto 3000.

## 📝 Próximas Mejoras

- [ ] Autenticación de usuarios
- [ ] Historial de evaluaciones
- [ ] Reportes y estadísticas
- [ ] Notificaciones por correo
- [ ] Más formularios para otros departamentos

## 👥 Soporte

Para soporte técnico, contactar al equipo de Desarrollo de Tropical Paradise Fruits Co.

---

© 2025 Tropical Paradise Fruits Co. - Todos los derechos reservados
