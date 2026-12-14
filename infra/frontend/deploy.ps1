# Build the frontend and publish it to Amplify Hosting (manual deployment, no Git connection).
# Run from infra\frontend after "terraform apply":   .\deploy.ps1
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""
function Check($step) { if ($LASTEXITCODE -ne 0) { throw "$step failed (exit $LASTEXITCODE)" } }

$app = terraform output -raw app_id; Check "terraform output app_id"
$branch = terraform output -raw branch; Check "terraform output branch"
$region = terraform output -raw region; Check "terraform output region"
$url = terraform output -raw app_url; Check "terraform output app_url"

Push-Location ..\..\frontend
# Build only (no "npm ci"): reinstalling fails while "npm run dev" holds files in node_modules.
try { npm run build; Check "npm run build" } finally { Pop-Location }

# Zip dist with "/" in entry names (Compress-Archive on Windows PowerShell writes "\", which Amplify rejects).
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$dist = (Resolve-Path ..\..\frontend\dist).Path
$zip = Join-Path $env:TEMP "impactmesh-site.zip"
if (Test-Path $zip) { Remove-Item $zip }
$archive = [System.IO.Compression.ZipFile]::Open($zip, "Create")
try {
  Get-ChildItem $dist -Recurse -File | ForEach-Object {
    $name = $_.FullName.Substring($dist.Length + 1).Replace("\", "/")
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $name) | Out-Null
  }
} finally { $archive.Dispose() }

$dep = aws amplify create-deployment --app-id $app --branch-name $branch --region $region --output json | ConvertFrom-Json
Check "amplify create-deployment"
Invoke-WebRequest -Uri $dep.zipUploadUrl -Method Put -InFile $zip -ContentType "application/zip" -UseBasicParsing | Out-Null
aws amplify start-deployment --app-id $app --branch-name $branch --job-id $dep.jobId --region $region | Out-Null
Check "amplify start-deployment"
Write-Host "Publishing (job $($dep.jobId))..."

$tries = 0
do {
  Start-Sleep -Seconds 5
  $tries++
  $status = aws amplify get-job --app-id $app --branch-name $branch --job-id $dep.jobId --region $region `
    --query job.summary.status --output text
} while ($tries -lt 60 -and $status -in @("PENDING", "PROVISIONING", "RUNNING", "CANCELLING"))

if ($status -ne "SUCCEED") { throw "Amplify deployment ended with status $status" }
Write-Host "Published: $url"
