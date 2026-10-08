param([int]$Port = 8080)

$root = $PSScriptRoot
$csFile = Join-Path $root "StaticServer.cs"

Add-Type -Path $csFile

Write-Host "=========================================="
Write-Host " LirAca High-Performance Server Started!"
Write-Host " Local PC:  http://localhost:$Port/"
Write-Host " Local PC:  http://127.0.0.1:$Port/"

try {
  $hostName = [System.Net.Dns]::GetHostName()
  $allIps = [System.Net.Dns]::GetHostAddresses($hostName).IPAddressToString
  foreach ($ip in $allIps) {
    if ($ip -and $ip -match '^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$' -and -not $ip.StartsWith('127.')) {
      Write-Host " Other Devices: http://$($ip):$Port/"
    }
  }
} catch {}
Write-Host "=========================================="

$server = New-Object StaticServer($root, $Port)
$server.Start()
