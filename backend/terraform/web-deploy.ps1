# Publishes the frontend to the EC2 instance (nginx on port 80) while CloudFront is unavailable.
# Builds frontend\dist, uploads it to the docs bucket (site/dist/), then runs web.sh on the instance through SSM.
# Run from backend\terraform after "terraform apply":   .\web-deploy.ps1
param([string]$Region = "ap-south-1")
$ErrorActionPreference = "Stop"
$env:AWS_PAGER = ""

function Check($step) { if ($LASTEXITCODE -ne 0) { throw "$step failed (exit $LASTEXITCODE)" } }

Push-Location $PSScriptRoot
try {
  $bucket = terraform output -raw docs_bucket; Check "terraform output docs_bucket"
  $id = terraform output -raw instance_id; Check "terraform output instance_id"
  $url = terraform output -raw web_url; Check "terraform output web_url"

  Push-Location ..\..\frontend
  try {
    npm run build; Check "npm run build"
    aws s3 sync dist "s3://$bucket/site/dist/" --delete --region $Region; Check "upload to S3"
  } finally { Pop-Location }

  $cmd = "bash /opt/impactmesh/backend/terraform/web.sh $bucket $Region"
  $cid = aws ssm send-command --instance-ids $id --document-name AWS-RunShellScript `
    --parameters "commands=$cmd" --region $Region --query Command.CommandId --output text
  Check "ssm send-command"
  Write-Host "Updating the website on the instance ($cid)..."

  $tries = 0
  do {
    Start-Sleep -Seconds 10
    $tries++
    try {
      $status = aws ssm get-command-invocation --command-id $cid --instance-id $id --region $Region `
        --query Status --output text
    } catch { $status = "Pending" }   # the result can take a few seconds to appear
  } while ($tries -lt 30 -and $status -in @("Pending", "InProgress", "Delayed", $null, ""))

  if ($status -ne "Success") {
    aws ssm get-command-invocation --command-id $cid --instance-id $id --region $Region `
      --query StandardErrorContent --output text
    throw "Website update ended with status $status"
  }
  Write-Host "Website updated: $url"
} finally { Pop-Location }
