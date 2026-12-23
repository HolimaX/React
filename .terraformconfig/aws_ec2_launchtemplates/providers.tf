# Terraform AWS Provider Configuration
# Authenticate via IAM Roles, AWS OIDC, AWS SSO, or standard AWS SDK credential chains
# rather than static access_key/secret_key variables.

provider "aws" {
  region = var.aws_region
}
