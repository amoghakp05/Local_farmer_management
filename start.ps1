$ErrorActionPreference = "Continue"

# 1. Determine base directories
$ProjectRoot = $PSScriptRoot
$FrontendDir = Join-Path $ProjectRoot "frontend"

Set-Location $FrontendDir

Write-Host "======================================================================" -ForegroundColor Green
Write-Host "   KHETBAZAAR: LOCAL FARMER MANAGEMENT SYSTEM" -ForegroundColor Green
Write-Host "   Project Folder: $ProjectRoot" -ForegroundColor Yellow
Write-Host "======================================================================" -ForegroundColor Green
Write-Host ""

# 2. Port conflict detection and auto-assignment function
# Using dedicated default port 3030 to avoid collisions with other projects (e.g., DimensionShift on port 3000)
$DEFAULT_PORT = 3030

function Test-PortAvailable([int]$port) {
    try {
        $listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $port)
        $listener.Start()
        $listener.Stop()
        return $true
    } catch {
        return $false
    }
}

# Clean up any lingering KhetBazaar next dev processes holding .next\dev\lock
$frontendPattern = [regex]::Escape($FrontendDir)
Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue | ForEach-Object {
    if ($_.CommandLine -and $_.CommandLine -match $frontendPattern) {
        Write-Host "[INFO] Stopping lingering KhetBazaar node process (PID $($_.ProcessId))..." -ForegroundColor Yellow
        Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
    }
}

$portOccupied = Get-NetTCPConnection -LocalPort $DEFAULT_PORT -State Listen -ErrorAction SilentlyContinue
if ($portOccupied) {
    foreach ($conn in $portOccupied) {
        $proc = Get-Process -Id $conn.OwningProcess -ErrorAction SilentlyContinue
        if ($proc -and ($proc.ProcessName -like "*node*" -or $proc.ProcessName -like "*next*")) {
            Write-Host "[INFO] Freeing port $DEFAULT_PORT from lingering process (PID $($proc.Id))..." -ForegroundColor Yellow
            taskkill /F /PID $proc.Id >$null 2>&1
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Start-Sleep -Milliseconds 800
}

$lockFile = Join-Path $FrontendDir ".next\dev\lock"
if (Test-Path $lockFile) {
    Remove-Item $lockFile -Force -ErrorAction SilentlyContinue
}

# Check if port 3030 is available, or find next free port
$targetPort = $DEFAULT_PORT
if (-not (Test-PortAvailable $targetPort)) {
    Write-Host "[WARN] Port $DEFAULT_PORT is occupied. Finding an available alternative port..." -ForegroundColor Yellow
    for ($p = 3031; $p -le 3060; $p++) {
        if (Test-PortAvailable $p) {
            $targetPort = $p
            break
        }
    }
}

$targetUrl = "http://localhost:$targetPort"
$host.UI.RawUI.WindowTitle = "KhetBazaar - Local Farmer Management ($targetUrl)"

Write-Host "[INFO] Assigned Port:   $targetPort" -ForegroundColor Green
Write-Host "[INFO] Target Web URL:  $targetUrl" -ForegroundColor Cyan
Write-Host ""

# 3. Ensure frontend dependencies are installed (including @google/genai)
if (-not (Test-Path "node_modules") -or -not (Test-Path "node_modules\@google\genai")) {
    Write-Host "[INFO] Installing/updating frontend dependencies..." -ForegroundColor Cyan
    npm install --legacy-peer-deps
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] npm install encountered an error." -ForegroundColor Red
        Exit $LASTEXITCODE
    }
}

# 3b. Check AI configuration status in frontend/.env.local (never print key)
$envLocalPath = Join-Path $FrontendDir ".env.local"
if (Test-Path $envLocalPath) {
    $envContent = Get-Content $envLocalPath -Raw
    $aiOn = $envContent -match "(?m)^NEXT_PUBLIC_AI_ENABLED=true"
    $hasKey = ($envContent -match "(?m)^GEMINI_API_KEY=(.+)") -and ($Matches[1].Trim() -ne "") -and ($Matches[1].Trim() -ne "your-gemini-key-here")
    if ($aiOn -and $hasKey) {
        Write-Host "[INFO] Sahayak AI:     ENABLED (Gemini API key configured)" -ForegroundColor Green
    } elseif ($aiOn) {
        Write-Host "[WARN] Sahayak AI:     ENABLED, but GEMINI_API_KEY is missing in frontend/.env.local" -ForegroundColor Yellow
    } else {
        Write-Host "[INFO] Sahayak AI:     DISABLED (feature flag is false)" -ForegroundColor Gray
    }
} else {
    Write-Host "[INFO] Sahayak AI:     DISABLED (no frontend/.env.local found)" -ForegroundColor Gray
}
Write-Host ""

# 4. Launch background job that opens browser ONLY once KhetBazaar is serving on $targetUrl
Start-Job -ScriptBlock {
    param($url)
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Seconds 1
        try {
            $res = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 2
            if ($res.StatusCode -eq 200) {
                Start-Process $url
                break
            }
        } catch {}
    }
} -ArgumentList $targetUrl | Out-Null

Write-Host "[INFO] Starting Next.js Turbopack development server on port $targetPort..." -ForegroundColor Green
Write-Host "[INFO] Browser will automatically open once KhetBazaar is ready at $targetUrl" -ForegroundColor Gray
Write-Host "[INFO] Press Ctrl + C to stop the server." -ForegroundColor Yellow
Write-Host ""

# 5. Start dev server bound specifically to $targetPort
$env:PORT = "$targetPort"
npm run dev -- -p $targetPort
