variable "aws_region" {
  description = "AWS Region for the state bucket"
  type        = string
  default     = "eu-north-1"
}

variable "project" {
  description = "Short lowercase name used as a prefix for every resource"
  type        = string
  default     = "sente"

  validation {
    condition     = can(regex("^[a-z0-9-]{3,20}$", var.project))
    error_message = "Use 3-20 lowercase letters, numbers or hyphens."
  }
}

variable "github_repository" {
  description = "GitHub repository allowed to deploy, in the form OWNER/REPO (e.g. utamu-group4/sente)"
  type        = string

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repository))
    error_message = "Use the form OWNER/REPO."
  }
}

variable "deploy_branch" {
  description = "The approved branch whose pushes may deploy"
  type        = string
  default     = "main"
}

variable "create_github_oidc_provider" {
  description = "Set to false if this AWS account already has the token.actions.githubusercontent.com OIDC provider"
  type        = bool
  default     = true
}

variable "allow_state_bucket_destroy" {
  description = "Allow terraform destroy to delete the state bucket even if it contains files (clean-up only)"
  type        = bool
  default     = false
}
