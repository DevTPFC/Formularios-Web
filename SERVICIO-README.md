# ========================================
# MANUAL DE USO DEL SERVICIO
# ========================================

## Instalación del Servicio

### 1. Requisitos Previos
- Node.js instalado (versión 14 o superior)
- Acceso como Administrador de Windows

### 2. Instalación
1. Abre PowerShell como **Administrador**
   - Clic derecho en el botón de Windows
   - Selecciona "Windows PowerShell (Administrador)"

2. Navega a la carpeta del proyecto:
   ```powershell
   cd "C:\Users\jrodriguez\TROPICAL PARADISE FRUITS\Daniel Munoz Kooper - Soporte\Desarrollo\Formularios-Web"
   ```

3. Ejecuta el script de instalación:
   ```powershell
   .\install-service.ps1
   ```

4. El script hará:
   - Instalar PM2 (gestor de procesos)
   - Configurar inicio automático
   - Crear reglas de firewall
   - Iniciar el servicio

### 3. Verificación
El servicio debería estar corriendo. Verifica con:
```powershell
pm2 status
```

Deberías ver "formularios-web" con estado "online".

## Comandos Útiles

### Ver estado del servicio
```powershell
pm2 status
```

### Ver logs en tiempo real
```powershell
pm2 logs formularios-web
```

### Reiniciar el servicio
```powershell
pm2 restart formularios-web
```

### Detener el servicio
```powershell
pm2 stop formularios-web
```

### Iniciar el servicio
```powershell
pm2 start formularios-web
```

### Ver información detallada
```powershell
pm2 show formularios-web
```

### Ver monitoreo en tiempo real
```powershell
pm2 monit
```

## Acceso a la Aplicación

### Desde el mismo servidor:
```
http://localhost:3000
```

### Desde otros equipos de la red (LAN):
```
http://[IP-DEL-SERVIDOR]:3000
```

Para saber la IP del servidor, ejecuta:
```powershell
ipconfig
```
Busca la dirección IPv4 de tu adaptador de red.

## Archivos de Log

Los logs se guardan en:
- `logs/pm2-out.log` - Logs normales
- `logs/pm2-error.log` - Logs de errores

Para ver logs recientes:
```powershell
pm2 logs formularios-web --lines 100
```

## Desinstalación

Si necesitas desinstalar el servicio:

1. Abre PowerShell como Administrador
2. Navega a la carpeta del proyecto
3. Ejecuta:
   ```powershell
   .\uninstall-service.ps1
   ```

## Problemas Comunes

### El servicio no inicia
1. Verifica que Node.js esté instalado: `node --version`
2. Verifica que PM2 esté instalado: `pm2 --version`
3. Revisa los logs: `pm2 logs formularios-web`

### No puedo acceder desde otros equipos
1. Verifica el firewall de Windows
2. Asegúrate de que el puerto 3000 esté permitido
3. Verifica que la IP sea correcta con `ipconfig`

### El servicio no inicia al reiniciar Windows
1. Ejecuta como Administrador:
   ```powershell
   pm2 startup
   pm2 save
   ```

## Actualización de la Aplicación

Cuando hagas cambios en el código:

1. Reinicia el servicio:
   ```powershell
   pm2 restart formularios-web
   ```

2. Si agregaste nuevas dependencias (package.json):
   ```powershell
   npm install
   pm2 restart formularios-web
   ```

## Soporte

Para más información sobre PM2:
- Documentación oficial: https://pm2.keymetrics.io/
- Comandos: https://pm2.keymetrics.io/docs/usage/quick-start/
