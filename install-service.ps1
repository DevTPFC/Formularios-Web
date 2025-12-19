# ========================================
# INSTALACIÓN DEL SERVICIO - FORMULARIOS WEB
# ========================================

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "   INSTALACIÓN DE SERVICIO AUTOMÁTICO" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si se está ejecutando como administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: Este script debe ejecutarse como Administrador" -ForegroundColor Red
    Write-Host ""
    Write-Host "Haz clic derecho en PowerShell y selecciona 'Ejecutar como Administrador'" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host "1. Instalando PM2 globalmente..." -ForegroundColor Yellow
npm install -g pm2
npm install -g pm2-windows-startup

Write-Host "`n2. Configurando PM2 para inicio automático..." -ForegroundColor Yellow
pm2-startup install

Write-Host "`n3. Creando carpeta de logs..." -ForegroundColor Yellow
if (-not (Test-Path ".\logs")) {
    New-Item -ItemType Directory -Path ".\logs" | Out-Null
    Write-Host "   Carpeta 'logs' creada" -ForegroundColor Green
}

Write-Host "`n4. Iniciando aplicación con PM2..." -ForegroundColor Yellow
pm2 start ecosystem.config.json

Write-Host "`n5. Guardando configuración de PM2..." -ForegroundColor Yellow
pm2 save

Write-Host "`n6. Configurando regla de firewall..." -ForegroundColor Yellow
$firewallRuleName = "Formularios Web Node.js"
$existingRule = Get-NetFirewallRule -DisplayName $firewallRuleName -ErrorAction SilentlyContinue

if ($existingRule) {
    Write-Host "   Regla de firewall ya existe, actualizando..." -ForegroundColor Cyan
    Remove-NetFirewallRule -DisplayName $firewallRuleName
}

New-NetFirewallRule -DisplayName $firewallRuleName `
    -Direction Inbound `
    -Action Allow `
    -Protocol TCP `
    -LocalPort 3000 `
    -Program "C:\Program Files\nodejs\node.exe" `
    -Description "Permite acceso al servidor de Formularios Web desde la red local"

Write-Host "   Regla de firewall creada correctamente" -ForegroundColor Green

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "   INSTALACIÓN COMPLETADA" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "El servicio se ha configurado correctamente y se iniciará" -ForegroundColor White
Write-Host "automáticamente cuando el servidor se reinicie." -ForegroundColor White
Write-Host ""
Write-Host "Comandos útiles:" -ForegroundColor Yellow
Write-Host "  pm2 status              - Ver estado del servicio" -ForegroundColor White
Write-Host "  pm2 logs formularios-web - Ver logs en tiempo real" -ForegroundColor White
Write-Host "  pm2 restart formularios-web - Reiniciar servicio" -ForegroundColor White
Write-Host "  pm2 stop formularios-web    - Detener servicio" -ForegroundColor White
Write-Host "  pm2 start formularios-web   - Iniciar servicio" -ForegroundColor White
Write-Host ""

# Mostrar información de acceso
$port = 3000
$localIP = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {$_.InterfaceAlias -notlike "*Loopback*" -and $_.IPAddress -notlike "169.254.*"} | Select-Object -First 1).IPAddress

Write-Host "Acceso a la aplicación:" -ForegroundColor Yellow
Write-Host "  Local:  http://localhost:$port" -ForegroundColor White
if ($localIP) {
    Write-Host "  Red:    http://${localIP}:$port" -ForegroundColor White
}
Write-Host ""

Read-Host "Presiona Enter para salir"
