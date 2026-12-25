param(
  [string]$OutputDirectory = (Join-Path $PSScriptRoot "..\backups")
)

$ErrorActionPreference = "Stop"
if (-not $env:SUPABASE_DB_URL) {
  throw "Set SUPABASE_DB_URL in the process environment before running this backup."
}

$dumpCommand = Get-Command pg_dump -ErrorAction SilentlyContinue
if (-not $dumpCommand) {
  throw "PostgreSQL client tools are required. Install pg_dump and add it to PATH."
}

$resolvedOutput = [IO.Path]::GetFullPath($OutputDirectory)
New-Item -ItemType Directory -Force -Path $resolvedOutput | Out-Null
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = Join-Path $resolvedOutput "bem-ftik-$timestamp.dump"
& $dumpCommand.Source --format=custom --no-owner --no-acl --file $file $env:SUPABASE_DB_URL
if ($LASTEXITCODE -ne 0) {
  Remove-Item -LiteralPath $file -Force -ErrorAction SilentlyContinue
  throw "pg_dump failed with exit code $LASTEXITCODE."
}
Write-Output "Supabase backup saved to $file"
