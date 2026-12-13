output "app_url" {
  description = "Open this in the browser."
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "site_bucket" {
  description = "Upload frontend/dist here."
  value       = aws_s3_bucket.site.id
}

output "distribution_id" {
  description = "Used to clear CloudFront's cache after each upload."
  value       = aws_cloudfront_distribution.site.id
}
