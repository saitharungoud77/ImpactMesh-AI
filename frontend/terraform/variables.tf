variable "project" {
  type    = string
  default = "impactmesh"
}

variable "region" {
  description = "Region of the S3 bucket that holds the built site (CloudFront itself is global)."
  type        = string
  default     = "ap-south-1"
}

variable "backend_origin_domain" {
  description = "Public DNS name of the backend (output backend_origin_domain of the backend Terraform)."
  type        = string
}

variable "backend_port" {
  description = "Port the backend listens on."
  type        = number
  default     = 8000
}

variable "price_class" {
  description = "PriceClass_200 covers India, Asia, Europe and North America."
  type        = string
  default     = "PriceClass_200"
}
