# Installs gdiff on Windows: adds the repo's bin folder to the user PATH.
# Usage: .\install.ps1            (install)
#        .\install.ps1 -Uninstall (remove from PATH)
param([switch]$Uninstall)

$bin = Join-Path $PSScriptRoot "bin"
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
$parts = @($userPath -split ";" | Where-Object { $_ -ne "" })
$present = $parts | Where-Object { $_.TrimEnd("\") -ieq $bin.TrimEnd("\") }

if ($Uninstall) {
    $new = ($parts | Where-Object { $_.TrimEnd("\") -ine $bin.TrimEnd("\") }) -join ";"
    [Environment]::SetEnvironmentVariable("Path", $new, "User")
    Write-Host "gdiff removed from the user PATH. Open a new terminal."
    return
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Warning "Node.js was not found. gdiff needs Node 18 or newer: https://nodejs.org"
}

if ($present) {
    Write-Host "gdiff was already in the PATH ($bin)."
} else {
    [Environment]::SetEnvironmentVariable("Path", (($parts + $bin) -join ";"), "User")
    Write-Host "Added to the user PATH: $bin"
}
if (-not (($env:Path -split ";") | Where-Object { $_.TrimEnd("\") -ieq $bin.TrimEnd("\") })) {
    $env:Path = "$env:Path;$bin"
}
Write-Host "Done. Try 'gdiff' inside any git repo (new terminals too)."
