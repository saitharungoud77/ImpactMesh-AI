output "backend_origin_domain" {
  description = "Public DNS name of the instance (the website uses web_domain instead)."
  value       = aws_eip.backend.public_dns
}

output "instance_id" {
  description = "Connect with: aws ssm start-session --target <instance_id>"
  value       = aws_instance.backend.id
}

output "rds_endpoint" {
  value = aws_db_instance.main.address
}

output "docs_bucket" {
  description = "Knowledge documents (knowledge/) and project notes (docs/)."
  value       = aws_s3_bucket.docs.id
}

output "ssm_prefix" {
  description = "Where the backend's secrets are stored."
  value       = local.ssm_prefix
}

locals {
  web_domain = coalesce(var.web_domain, "${replace(aws_eip.backend.public_ip, ".", "-")}.sslip.io")
}

output "web_domain" {
  description = "HTTPS name of the website; give it to the frontend Terraform as backend_domain."
  value       = local.web_domain
}

output "web_url" {
  description = "The website served by this instance (web.sh, HTTPS)."
  value       = "https://${local.web_domain}"
}

output "repo_url" {
  description = "The Git repository the instance runs (backend-deploy.ps1 points the instance at it)."
  value       = var.repo_url
}
