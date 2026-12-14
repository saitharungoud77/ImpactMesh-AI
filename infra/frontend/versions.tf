terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.60" }
  }

  # State in S3, shared by your PC and the GitHub pipeline. The bucket, key and region are given at init:
  # terraform init -backend-config="bucket=<state bucket>" -backend-config="key=frontend/terraform.tfstate"
  #                -backend-config="region=ap-south-1"      (see README.md)
  backend "s3" {}
}

provider "aws" {
  region = var.region
  default_tags { tags = { Project = var.project, Part = "frontend", ManagedBy = "terraform" } }
}
