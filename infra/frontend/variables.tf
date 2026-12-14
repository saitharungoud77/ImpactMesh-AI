variable "project" {
  type    = string
  default = "impactmesh"
}

variable "region" {
  description = "AWS region of the Amplify app (the site itself is served worldwide)."
  type        = string
  default     = "ap-south-1"
}

variable "backend_domain" {
  description = "Optional override. Leave unset: the backend's web_domain is read from the backend Terraform state."
  type        = string
  default     = null
}

variable "branch" {
  description = "Amplify branch name; it is the first part of the site address."
  type        = string
  default     = "main"
}
