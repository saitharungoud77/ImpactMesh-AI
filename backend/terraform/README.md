# Backend on AWS (Terraform)

Creates, in your account's default VPC:

| Resource | What it is |
|---|---|
| **EC2** (Amazon Linux 2023, `m7i-flex.large`, Elastic IP) | Runs the FastAPI backend on port 8000 and the three mock APIs (8101-8103, local only) as systemd services |
| **RDS PostgreSQL** (`db.t4g.micro`, encrypted, private) | The `impactmesh` database; optionally the `carsales` demo database too |
| **S3 docs bucket** (private, encrypted, versioned) | `knowledge/` (documents the root-cause agent and the chat bot use) and `context/` (project notes) |
| **SSM Parameter Store** (SecureString) | Database URL and password, admin password, OpenAI key; the instance reads them at boot |
| **Security groups** | Port 8000 only from CloudFront; port 80 (website) only if you set `web_cidr`; PostgreSQL only from the instance; SSH only if you set `ssh_cidr` |
| **IAM role** | Session Manager access, read its own SSM settings, read the docs bucket |

## Deploy

Needs Terraform 1.6+, the AWS CLI signed in to your account, and the code pushed to git.

```powershell
cd backend\terraform
Copy-Item terraform.tfvars.example terraform.tfvars   # fill in repo_url, admin_username, admin_password
terraform init
terraform validate
terraform plan
terraform apply
```

The instance needs about 10 minutes after `apply` to install packages and start. Watch it:

```powershell
aws ssm start-session --target (terraform output -raw instance_id)
sudo tail -f /var/log/impactmesh-setup.log      # ends with "ImpactMesh backend ready"
systemctl status impactmesh-api
```

Then deploy the frontend (`frontend/terraform`) with `backend_origin_domain` set to:

```powershell
terraform output -raw backend_origin_domain
```

## Day to day

| Task | How |
|---|---|
| New code | Push to `main`: GitHub Actions (`.github/workflows/deploy-backend.yml`) tests it and updates the instance. Or by hand: `terraform apply -replace=aws_instance.backend` (fresh instance, same database) |
| Update a knowledge document | Edit it in `backend/knowledge`, `terraform apply` (uploads to S3), then on the instance: `sudo systemctl restart impactmesh-api` after `aws s3 sync s3://<docs_bucket>/knowledge/ /opt/impactmesh/backend/knowledge/` |
| Logs | `journalctl -u impactmesh-api -f` (via Session Manager) |
| Reset an admin password | `cd /opt/impactmesh/backend; sudo -u impactmesh .venv/bin/python -m app.auth.create_admin --visible` |
| Demo data | In the app: **Connect → Reset demo scenario / Reset car-sales scenario** (carsales is registered automatically when `load_carsales = true`) |

## Notes

- **Secrets**: kept in SSM, not in user data. They are also in the Terraform state, so keep the state private
  (the commented `backend "s3"` block in `versions.tf` stores it in an S3 bucket).
- **HTTPS**: browsers reach CloudFront over HTTPS. CloudFront to the instance is plain HTTP on port 8000,
  limited to CloudFront's addresses. For production put an Application Load Balancer with an ACM certificate
  in front of the instance and switch the CloudFront origin to HTTPS.
- **AI model**: set `openai_api_key` for model-written root-cause text and the chat bot. Without it the backend
  uses template text and the chat bot says it cannot reach a model.
- **Uploaded files** on the Data Quality page are kept on the instance disk (`backend/data/uploads`).
- **AWS Free plan**: defaults fit it (`m7i-flex.large`, `db.t4g.micro`, 1-day backups, gp2). On a Paid plan you can
  set `instance_type`, `db_backup_retention_days = 7` and `db_storage_type = "gp3"` in `terraform.tfvars`.
- **Cost**: EC2 + RDS run all the time; `terraform destroy` removes everything
  (with `db_skip_final_snapshot = true` the database is deleted without a snapshot).

## Website from this instance (current setup)

AWS has not yet allowed CloudFront on this account ("account must be verified"; support asked for a longer
period of usage first). Until then the instance serves the website itself: nginx on port 80 serves the built
frontend and forwards `/api/` to the backend on 127.0.0.1:8000, so the app is one address.

1. In `terraform.tfvars` set `web_cidr = "0.0.0.0/0"` (anyone) or `"<your IP>/32"`, then `terraform apply`.
2. Publish the frontend, and again after every frontend change:

```powershell
cd backend\terraform
.\web-deploy.ps1          # npm build, upload to s3://<docs bucket>/site/dist/, run web.sh on the instance
```

`terraform output -raw web_url` is the address. It is plain HTTP: for HTTPS, point a domain at the Elastic IP
and add a Let's Encrypt certificate, or switch to `frontend/terraform` once CloudFront is allowed.

## Automatic deploys (GitHub Actions)

The workflow lives in `.github/workflows/deploy-backend.yml` (GitHub only runs workflows from that folder).

`.github/workflows/deploy-backend.yml` runs on every push to `main` that touches `backend/` or `context/`:
ruff and pytest, then it uploads `backend/knowledge` and `context` to the docs bucket and, through SSM, makes the
instance pull that commit and run `backend/terraform/update.sh` (install changed packages, sync the knowledge
documents, restart the four services, wait for `/api/health`). Pull requests only run the tests.

Add these in GitHub, **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Keys of a deploy-only IAM user (not your own keys) |
| `BACKEND_INSTANCE_ID` | `terraform output -raw instance_id` |
| `DOCS_BUCKET` | `terraform output -raw docs_bucket` |

Optional variable `AWS_REGION` (default `ap-south-1`). The deploy user needs: `ssm:SendCommand` and
`ssm:GetCommandInvocation` on the instance and the `AWS-RunShellScript` document, and `s3:ListBucket`,
`s3:PutObject`, `s3:DeleteObject` on the docs bucket. The workflow uses a GitHub environment named
`production`; add required reviewers there if each deploy should be approved.
