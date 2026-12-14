output "app_url" {
  description = "Open this in the browser."
  value       = "https://${aws_amplify_branch.main.branch_name}.${aws_amplify_app.site.default_domain}"
}

output "app_id" {
  description = "Amplify app id (deploy.ps1 uses it)."
  value       = aws_amplify_app.site.id
}

output "branch" {
  description = "Amplify branch the site is published to."
  value       = aws_amplify_branch.main.branch_name
}

output "region" {
  description = "Region of the Amplify app."
  value       = var.region
}
