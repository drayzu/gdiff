# Instala gdiff en Windows: agrega la carpeta bin del repo al PATH del usuario.
# Uso:  .\install.ps1            (instalar)
#       .\install.ps1 -Uninstall (quitar del PATH)
param([switch]$Uninstall)

$bin = Join-Path $PSScriptRoot "bin"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$parts = @($userPath -split ";" | Where-Object { $_ -ne "" })
$present = $parts | Where-Object { $_.TrimEnd("\") -ieq $bin.TrimEnd("\") }

if ($Uninstall) {
    $new = ($parts | Where-Object { $_.TrimEnd("\") -ine $bin.TrimEnd("\") }) -join ";"
    [Environment]::SetEnvironmentVariable("Path", $new, "User")
    Write-Host "gdiff quitado del PATH del usuario. Abre una terminal nueva."
    return
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Warning "No se encontró Node.js. gdiff necesita Node 18 o superior: https://nodejs.org"
}

if ($present) {
    Write-Host "gdiff ya estaba en el PATH ($bin)."
} else {
    [Environment]::SetEnvironmentVariable("Path", (($parts + $bin) -join ";"), "User")
    Write-Host "Agregado al PATH del usuario: $bin"
}
if (-not (($env:Path -split ";") | Where-Object { $_.TrimEnd("\") -ieq $bin.TrimEnd("\") })) {
    $env:Path = "$env:Path;$bin"
}
Write-Host "Listo. Prueba 'gdiff' dentro de cualquier repo git (en terminales nuevas también)."
