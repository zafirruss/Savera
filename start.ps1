# SAVERA - Startup Script
# Menjalankan Backend dan Frontend SAVERA secara bersamaan

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   SAVERA - Smart Financial Tracker" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check jika node tersedia
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js tidak ditemukan. Install dari https://nodejs.org" -ForegroundColor Red
    exit 1
}

# Check PostgreSQL
$pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
if (-not $pgService -or $pgService.Status -ne "Running") {
    Write-Host "[WARNING] PostgreSQL tidak berjalan. Memulai service..." -ForegroundColor Yellow
    Start-Service -Name "postgresql*" -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}
Write-Host "[OK] PostgreSQL berjalan" -ForegroundColor Green

# Jalankan Backend
Write-Host ""
Write-Host "Memulai Backend (Port 5000)..." -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList "-NoExit -Command `"cd 'd:\Savera\SAVERA\backend'; npm run dev`"" -WindowStyle Normal

Start-Sleep -Seconds 3

# Jalankan Frontend
Write-Host "Memulai Frontend (Port 3000)..." -ForegroundColor Yellow
Start-Process -FilePath "powershell" -ArgumentList "-NoExit -Command `"cd 'd:\Savera\SAVERA\frontend'; npm run dev`"" -WindowStyle Normal

Start-Sleep -Seconds 5

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   SAVERA berhasil dijalankan!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Backend API : http://localhost:5000" -ForegroundColor White
Write-Host "  Frontend    : http://localhost:3000" -ForegroundColor White
Write-Host "  Health Check: http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "Membuka browser..." -ForegroundColor Cyan
Start-Sleep -Seconds 2
Start-Process "http://localhost:3000"
