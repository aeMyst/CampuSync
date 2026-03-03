#!/usr/bin/env pwsh

# CampuSync - Docker Compose startup script
# Requires: Docker Desktop (or Docker Engine + Compose plugin) and PowerShell 7+

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot

# Verify docker is available
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error "Docker is not installed or not in PATH."
    exit 1
}

Write-Host "Building and starting CampuSync services..." -ForegroundColor Cyan
docker compose up -d --build --force-recreate

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nAll services started successfully!" -ForegroundColor Green
    Write-Host "  Frontend:  http://localhost:5173" -ForegroundColor Yellow
    Write-Host "  Backend:   http://localhost:8080" -ForegroundColor Yellow
    Write-Host "  Postgres:  localhost:5432" -ForegroundColor Yellow
} else {
    Write-Error "Docker Compose failed with exit code $LASTEXITCODE"
    exit $LASTEXITCODE
}
