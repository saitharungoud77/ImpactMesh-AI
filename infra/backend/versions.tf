terraform {
  required_version = ">= 1.6"
  required_providers {
    aws    = { source = "hashicorp/aws", version = "~> 5.60" }
    random = { source = "hashicorp/random", version = "~> 3.6" }
  }

  # State in S3, shared by your PC and the GitHub pipeline (which reads the outputs: instance_id, docs_bucket).
  # Bucket: impactmesh-tfstate-<account id>. Given at init (see README.md):
  # terraform init -backend-config="bucket=<state bucket>" -backend-config="key=backend/terraform.tfstate"
  #                -backend-config="region=ap-south-1"
  backend "s3" {}
}

provider "aws" {
  region = var.region
  default_tags { tags = { Project = var.project, Part = "backend", ManagedBy = "terraform" } }
}
