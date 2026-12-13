output "backend_origin_domain" {
  description = "Give this to the frontend Terraform as backend_origin_domain."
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
  description = "Knowledge documents (knowledge/) and project notes (context/)."
  value       = aws_s3_bucket.docs.id
}

output "ssm_prefix" {
  description = "Where the backend's secrets are stored."
  value       = local.ssm_prefix
}

output "web_url" {
  description = "The website when the instance serves it itself (web.sh, port 80, plain HTTP)."
  value       = "http://${aws_eip.backend.public_ip}"
}
