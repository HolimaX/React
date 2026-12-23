# Hardened EC2 Launch Template & Auto Scaling Group (IMDSv2 + Encrypted EBS)
resource "aws_launch_template" "LT1-V1" {
  name                                 = "Ubuntu-CD-K8s-Worker"
  disable_api_termination              = true
  image_id                             = data.aws_ami.ubuntu-1804.id
  instance_initiated_shutdown_behavior = "terminate"
  instance_type                        = "t3.micro"
  key_name                             = var.key_name != "" ? var.key_name : null
  vpc_security_group_ids               = var.vpc_security_group_ids

  iam_instance_profile {
    name = var.instance_profile_name
  }

  # Require IMDSv2 session tokens for instance metadata access
  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 1
  }

  # Encrypt root EBS volume at rest
  block_device_mappings {
    device_name = "/dev/sda1"
    ebs {
      encrypted             = true
      delete_on_termination = true
      volume_type           = "gp3"
    }
  }

  user_data = base64encode(data.template_file.user_data_hw.rendered)
}

resource "aws_autoscaling_group" "ASG1-V1" {
  availability_zones = ["us-east-2a"]
  desired_capacity   = 1
  max_size           = 1
  min_size           = 1

  launch_template {
    id      = aws_launch_template.LT1-V1.id
    version = "$Latest"
  }
}
