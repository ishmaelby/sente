variable "aws_region" {
  description = "AWS Region for the website bucket"
  type        = string
  default     = "eu-north-1"
}

variable "project" {
  description = "Short lowercase name used as a prefix for every resource (must match infra/bootstrap)"
  type        = string
  default     = "sente"
}

variable "environment" {
  description = "Deployment environment name"
  type        = string
  default     = "production"

  validation {
    condition     = contains(["dev", "staging", "production"], var.environment)
    error_message = "environment must be dev, staging or production."
  }
}

variable "github_repository" {
  description = "OWNER/REPO, used only as a tag so resources can be traced to their source code"
  type        = string
  default     = "unknown"
}

variable "price_class" {
  description = "CloudFront edge locations to use. PriceClass_All includes edges in Africa, closest to Uganda."
  type        = string
  default     = "PriceClass_All"

  validation {
    condition     = contains(["PriceClass_100", "PriceClass_200", "PriceClass_All"], var.price_class)
    error_message = "price_class must be PriceClass_100, PriceClass_200 or PriceClass_All."
  }
}
