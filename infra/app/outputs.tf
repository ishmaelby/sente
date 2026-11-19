output "site_bucket_name" {
  description = "Private S3 bucket that holds the app files (the pipeline uploads dist/ here)"
  value       = aws_s3_bucket.site.bucket
}

output "cloudfront_distribution_id" {
  description = "Used by the pipeline to invalidate the CloudFront cache after each deployment"
  value       = aws_cloudfront_distribution.site.id
}

output "website_url" {
  description = "Public HTTPS address of Sente. Open this on a phone to install the app."
  value       = "https://${aws_cloudfront_distribution.site.domain_name}"
}
