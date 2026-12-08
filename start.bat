@echo off
title KhetBazaar - Local Farmer Management
color 0A

:: Ensure working directory is this script's directory
cd /d "%~dp0"

echo ======================================================================
echo    KHETBAZAAR: LOCAL FARMER MANAGEMENT SYSTEM
echo ======================================================================
echo.

:: Forward to PowerShell launcher with ExecutionPolicy Bypass to safely handle port resolution
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*

echo.
echo [INFO] KhetBazaar server stopped.
pause
