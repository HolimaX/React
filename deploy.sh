#!/usr/bin/env bash
set -euo pipefail

# Parameterized S3 static asset deployment helper
# Keep target bucket names and cloud credentials in deployment environment variables.

if [[ -z "${CD_S3_BUCKET:-}" ]]; then
  echo "ERROR: CD_S3_BUCKET environment variable must be set (e.g. export CD_S3_BUCKET=your-cd-artifacts-bucket)." >&2
  exit 1
fi

if [[ ! "${CD_S3_BUCKET}" =~ ^[a-z0-9][a-z0-9.-]{1,61}[a-z0-9]$ ]]; then
  echo "ERROR: CD_S3_BUCKET does not match valid AWS S3 bucket naming rules." >&2
  exit 1
fi

S3_PREFIX="${CD_S3_PREFIX:-artifacts}"
if [[ ! "${S3_PREFIX}" =~ ^[a-zA-Z0-9/_-]+$ ]] || [[ "${S3_PREFIX}" == *".."* ]]; then
  echo "ERROR: CD_S3_PREFIX contains disallowed characters." >&2
  exit 1
fi

if [[ ! -d "./build" ]]; then
  echo "ERROR: ./build directory not found. Run 'npm run build' first." >&2
  exit 1
fi

echo "Deploying sanitized React production build to s3://${CD_S3_BUCKET}/${S3_PREFIX}/ ..."
aws s3 cp ./build "s3://${CD_S3_BUCKET}/${S3_PREFIX}/" --recursive --sse AES256
echo "Deployment complete."
