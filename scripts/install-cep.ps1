# Install AE MCP Bridge CEP extension & enable PlayerDebugMode for CSXS.11 / CSXS.12
$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$srcExt = Join-Path $repoRoot "cep\com.ae.mcp.bridge"
$cepRoot = Join-Path $env:APPDATA "Adobe\CEP\extensions"
$dstExt = Join-Path $cepRoot "com.ae.mcp.bridge"

Write-Host "[1/3] Mengaktifkan PlayerDebugMode = 1 pada HKCU:\Software\Adobe\CSXS.11 dan CSXS.12..."
foreach ($ver in @("CSXS.11", "CSXS.12")) {
    $regPath = "HKCU:\Software\Adobe\$ver"
    if (-not (Test-Path $regPath)) {
        New-Item -Path $regPath -Force | Out-Null
    }
    New-ItemProperty -Path $regPath -Name "PlayerDebugMode" -Value "1" -PropertyType String -Force | Out-Null
    Write-Host "  OK: $regPath -> PlayerDebugMode = 1"
}

Write-Host "[2/3] Memastikan direktori $cepRoot tersedia..."
if (-not (Test-Path $cepRoot)) {
    New-Item -ItemType Directory -Path $cepRoot -Force | Out-Null
}

Write-Host "[3/3] Memasang ekstensi CEP ke $dstExt..."
if (Test-Path $dstExt) {
    Remove-Item -LiteralPath $dstExt -Recurse -Force
}
Copy-Item -LiteralPath $srcExt -Destination $dstExt -Recurse -Force

Write-Host "`nSelesai! Buka Adobe After Effects 2024 lalu pilih:"
Write-Host "  Window -> Extensions -> AE MCP Bridge"
