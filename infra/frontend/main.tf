# The built React app on AWS Amplify Hosting: HTTPS at https://<branch>.<app id>.amplifyapp.com.
# Amplify serves it through CloudFront that Amplify itself runs, so this account does not need permission to
# create its own CloudFront distributions (AWS refused that for now).
# No Git connection: deploy.ps1 uploads frontend/dist as a zip (an Amplify "manual deployment").
# The backend's HTTPS name comes from the backend Terraform state (same S3 bucket), so nobody types it in.
data "aws_caller_identity" "me" {}

data "terraform_remote_state" "backend" {
  count   = var.backend_domain == null ? 1 : 0
  backend = "s3"
  config = {
    bucket = "impactmesh-tfstate-${data.aws_caller_identity.me.account_id}"
    key    = "backend/terraform.tfstate"
    region = var.region
  }
}

locals {
  backend_domain = coalesce(var.backend_domain, try(data.terraform_remote_state.backend[0].outputs.web_domain, null))
}

resource "aws_amplify_app" "site" {
  name     = "${var.project}-frontend"
  platform = "WEB"

  # Rules are checked top to bottom; the first match wins.

  # /api/... goes to the backend's HTTPS website (Amplify only proxies to HTTPS). Status 200 = reverse proxy:
  # the browser keeps the Amplify address, so the app needs no CORS and the sign-in token travels as before.
  custom_rule {
    source = "/api/<*>"
    target = "https://${local.backend_domain}/api/<*>"
    status = "200"
  }

  # App addresses such as /report/INV-1084 have no file behind them: serve index.html (single-page app).
  custom_rule {
    source = "</^[^.]+$|\\.(?!(css|gif|ico|jpg|jpeg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>"
    target = "/index.html"
    status = "200"
  }
}

resource "aws_amplify_branch" "main" {
  app_id      = aws_amplify_app.site.id
  branch_name = var.branch
  stage       = "PRODUCTION"
}
