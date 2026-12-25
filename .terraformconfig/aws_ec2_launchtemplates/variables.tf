# AWS Configuration Variables (Sanitized — no static credential variables)

variable "aws_region" {
  description = "AWS region for EC2 launch template resources"
  type        = string
  default     = "us-east-2"
}

variable "vpc_security_group_ids" {
  description = "List of least-privilege VPC security group IDs"
  type        = list(string)
  default     = []
}

variable "instance_profile_name" {
  description = "IAM instance profile name attached to EC2 worker nodes"
  type        = string
  default     = "cd-worker-instance-profile"
}

variable "key_name" {
  description = "Optional EC2 SSH key pair name (prefer AWS Systems Manager Session Manager)"
  type        = string
  default     = ""
}
