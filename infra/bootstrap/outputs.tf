output "state_bucket_name" {
  description = "Save as the GitHub repository variable TF_STATE_BUCKET"
  value       = aws_s3_bucket.tfstate.bucket
}

output "deploy_role_arn" {
  description = "Save as the GitHub repository variable AWS_DEPLOY_ROLE_ARN"
  value       = aws_iam_role.github_deploy.arn
}

output "aws_region" {
  description = "Save as the GitHub repository variable AWS_REGION"
  value       = var.aws_region
}
