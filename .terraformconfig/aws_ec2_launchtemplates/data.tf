# Bootstrap user-data template for EC2 worker instances
data "template_file" "user_data_hw" {
  template = <<EOF
#!/bin/bash
set -euo pipefail
apt-get update -y
apt-get install -y awscli docker.io jq
EOF
}

# Parameterized kubeadm join template (inject short-lived tokens from AWS Secrets Manager / SSM Parameter Store)
# Never hardcode bootstrap tokens or CA certificate hashes in version control.
data "template_file" "kubeadm_join_hw" {
  template = <<EOF
#!/bin/bash
set -euo pipefail
# Retrieve short-lived join parameters securely from AWS SSM Parameter Store at runtime:
# kubeadm join "$${CONTROL_PLANE_ENDPOINT}" \
#   --token "$${KUBEADM_JOIN_TOKEN}" \
#   --discovery-token-ca-cert-hash "sha256:$${KUBEADM_CA_CERT_HASH}"
EOF
}
