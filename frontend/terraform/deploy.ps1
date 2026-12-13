# Build the frontend and publish it to S3 + CloudFront. Run from frontend\terraform after `terraform apply`.
$ErrorActionPreference = "Stop"
$bucket = terraform output -raw site_bucket
$dist = terraform output -raw distribution_id
Push-Location ..
npm ci
npm run build
Pop-Location
# Hashed assets can be cached for a year; index.html must always be fresh.
aws s3 sync ..\dist "s3://$bucket" --delete --exclude index.html --cache-control "public,max-age=31536000,immutable"
aws s3 cp ..\dist\index.html "s3://$bucket/index.html" --cache-control "no-cache"
aws cloudfront create-invalidation --distribution-id $dist --paths "/index.html" "/" | Out-Null
Write-Host "Published: $(terraform output -raw app_url)"
