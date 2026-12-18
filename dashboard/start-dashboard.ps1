$ErrorActionPreference = "Stop"
$dashboardDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$server = Join-Path $dashboardDir "server.py"
Start-Process -FilePath "python" -ArgumentList @($server) -WorkingDirectory $dashboardDir -WindowStyle Hidden
Start-Sleep -Milliseconds 900
Start-Process "http://127.0.0.1:8765"
