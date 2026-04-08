param(
  [string]$BaseUrl = "http://localhost:5000",
  [string]$Email = "test@example.com",
  [string]$Password = "secret123",
  [string]$Name = "Test User"
)

$ErrorActionPreference = "Stop"

function Step($label) {
  Write-Host "`n==> $label" -ForegroundColor Cyan
}

function Json($obj) {
  return ($obj | ConvertTo-Json -Depth 8)
}

Step "Health check"
$health = Invoke-RestMethod -Method GET -Uri "$BaseUrl/health"
Write-Host (Json $health)

Step "Register (safe to ignore conflict if user exists)"
try {
  $registerBody = @{ name = $Name; email = $Email; password = $Password } | ConvertTo-Json
  $register = Invoke-RestMethod -Method POST -Uri "$BaseUrl/api/auth/register" -ContentType "application/json" -Body $registerBody
  Write-Host (Json $register)
} catch {
  Write-Host "Register skipped: $($_.Exception.Message)" -ForegroundColor Yellow
}

Step "Login"
$loginBody = @{ email = $Email; password = $Password } | ConvertTo-Json
$login = Invoke-RestMethod -Method POST -Uri "$BaseUrl/api/auth/login" -ContentType "application/json" -Body $loginBody
$token = $login.token
if (-not $token) { throw "Login failed: token not returned" }
Write-Host "JWT acquired"

$headers = @{ Authorization = "Bearer $token" }

Step "Create transaction"
$createBody = @{
  merchant = "Amazon"
  amount = 499.99
  date = (Get-Date).ToString("o")
  currency = "INR"
  notes = "Smoke test payment"
} | ConvertTo-Json
$created = Invoke-RestMethod -Method POST -Uri "$BaseUrl/api/transactions" -Headers $headers -ContentType "application/json" -Body $createBody
Write-Host (Json $created)

Step "List transactions"
$list = Invoke-RestMethod -Method GET -Uri "$BaseUrl/api/transactions" -Headers $headers
if (-not $list -or $list.Count -eq 0) { throw "No transactions found after create" }
$txId = $list[0]._id
Write-Host "Using txId: $txId"

Step "Update transaction notes"
$patchBody = @{ notes = "Updated from smoke script" } | ConvertTo-Json
$updated = Invoke-RestMethod -Method PATCH -Uri "$BaseUrl/api/transactions/$txId" -Headers $headers -ContentType "application/json" -Body $patchBody
Write-Host (Json $updated)

Step "Delete transaction"
Invoke-RestMethod -Method DELETE -Uri "$BaseUrl/api/transactions/$txId" -Headers $headers
Write-Host "Delete ok"

Step "Smoke test complete"
