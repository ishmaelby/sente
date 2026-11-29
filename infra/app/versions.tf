terraform {
  required_version = ">= 1.10.0" # 1.10+ is needed for S3 native state locking (use_lockfile)

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }

  # Remote state in the S3 bucket created by infra/bootstrap.
  # The bucket name is passed at init time, so it is not hard-coded:
  #   terraform init -backend-config="bucket=<state bucket name>"
  backend "s3" {
    key          = "sente/app/terraform.tfstate"
    region       = "eu-north-1"
    encrypt      = true
    use_lockfile = true # S3 lock file stops two people/pipelines changing infrastructure at once
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project
      Environment = var.environment
      ManagedBy   = "terraform"
      Repository  = var.github_repository
      Course      = "S26.CNW 2203"
    }
  }
}
