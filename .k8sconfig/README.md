# General Kubernetes Node Role Mapping (Reference Template)

- `frontend` — Cloud Dashboard web tier
- `application` — Companion visualization and custom integrator workloads

Example cluster node layout (replace with your own private subnet nodes):

```text
NAME                  STATUS   ROLES               AGE   VERSION
<application-node-1>  Ready    application,worker  -     v1.30.x
<frontend-node-1>     Ready    frontend,worker     -     v1.30.x
<control-plane-node>  Ready    control-plane       -     v1.30.x
<monitoring-node-1>   Ready    monitoring,worker   -     v1.30.x
```

# Known Issues & Troubleshooting References

## Issue #1 — CNI / Dashboard Pod Startup

Upstream reference: https://github.com/kubernetes/kubernetes/issues/76531

Use pinned, supported CNI manifests and inject any CNI encryption secret via Kubernetes Secrets (`<your-cni-secret-name>`) rather than hardcoding secret names or pulling mutable remote scripts.

## Issue #2 — Container Runtime cgroup Stats

Upstream reference: https://github.com/kubernetes/kubernetes/issues/56850

## Issue #3 — Pod Container Deletion Race

Upstream reference: https://github.com/kubernetes/kubeadm/issues/1026

## Issue #4 — Pod Sandbox Timeout

Upstream reference: https://github.com/kubernetes/kubeadm/issues/1078
