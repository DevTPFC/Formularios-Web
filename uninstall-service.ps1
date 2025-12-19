# ========================================
# DESINSTALACIÓN DEL SERVICIO
# ========================================

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "   DESINSTALACIÓN DE SERVICIO" -ForegroundColor Red
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar si se está ejecutando como administrador
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: Este script debe ejecutarse como Administrador" -ForegroundColor Red
    Write-Host ""
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host "1. Deteniendo aplicación..." -ForegroundColor Yellow
pm2 stop formularios-web 2>$null

Write-Host "`n2. Eliminando de PM2..." -ForegroundColor Yellow
pm2 delete formularios-web 2>$null
pm2 save

Write-Host "`n3. Desinstalando inicio automático..." -ForegroundColor Yellow
pm2-startup uninstall

Write-Host "`n4. Eliminando regla de firewall..." -ForegroundColor Yellow
Remove-NetFirewallRule -DisplayName "Formularios Web Node.js" -ErrorAction SilentlyContinue

Write-Host "`n==========================================" -ForegroundColor Cyan
Write-Host "   DESINSTALACIÓN COMPLETADA" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

Read-Host "Presiona Enter para salir"
