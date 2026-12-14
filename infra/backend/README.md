# Backend on AWS (Terraform)

Creates, in your account's default VPC:

| Resource | What it is |
|---|---|
| **EC2** (Amazon Linux 2023, `m7i-flex.large`, Elastic IP) | Runs the FastAPI backend on port 8000 and the three mock APIs (8101-8103, local only) as systemd services |
| **RDS PostgreSQL** (`db.t4g.micro`, encrypted, private) | The `impactmesh` database; optionally the `carsales` demo database too |
| **S3 docs bucket** (private, encrypted, versioned) | `knowledge/` (documents the root-cause agent and the chat bot use) and `docs/` (the project notes) |
| **SSM Parameter Store** (SecureString) | Database URL and password, admin password, OpenAI key; the instance reads them at boot |
| **Security groups** | Ports 80 and 443 (nginx website, which forwards `/api` to the API on the instance) only if you set `web_cidr`; the API port 8000 is not open; PostgreSQL only from the instance; SSH only if you set `ssh_cidr` |
| **IAM role** | Session Manager access, read its own SSM settings, read the docs bucket |

## Deploy

Needs Terraform 1.6+, the AWS CLI signed in to your account, the code pushed to git, and the state bucket
`impactmesh-tfstate-<account id>` (created once, see `infra/frontend/README.md`).

```powershell
cd infra\backend
Copy-Item terraform.tfvars.example terraform.tfvars   # fill in repo_url, admin_username, admin_password
terraform init -backend-config="bucket=impactmesh-tfstate-<account id>" -backend-config="key=backend/terraform.tfstate" -backend-config="region=ap-south-1"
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

Then deploy the frontend (`infra/frontend`) with `backend_domain` set to:

```powershell
terraform output -raw web_domain
```

## Day to day

| Task | How |
|---|---|
| New code | Push to `main`, then `.\backend-deploy.ps1` updates the instance. Or `terraform apply -replace=aws_instance.backend` (fresh instance, same database) |
| Update a knowledge document | Edit it in `backend/knowledge/`, `terraform apply` (uploads to S3), then on the instance: `sudo systemctl restart impactmesh-api` after `aws s3 sync s3://<docs_bucket>/knowledge/ /opt/impactmesh/backend/knowledge/` |
| Logs | `journalctl -u impactmesh-api -f` (via Session Manager) |
| Reset an admin password | `cd /opt/impactmesh/backend; sudo -u impactmesh .venv/bin/python -m app.auth.create_admin --visible` |
| Demo data | In the app: **Connect → Reset demo scenario / Reset car-sales scenario** (carsales is registered automatically when `load_carsales = true`) |

## Notes

- **Secrets**: kept in SSM, not in user data. Terraform also keeps them in its state, which lives in the private,
  encrypted state bucket (`backend/terraform.tfstate`); only your AWS user can read it.
- **HTTPS**: browsers reach Amplify over HTTPS, Amplify reaches nginx on the instance over HTTPS (Let's Encrypt),
  and nginx passes `/api` to FastAPI on the instance itself. For production put an Application Load Balancer with
  an ACM certificate and a real domain in front of the instance.
- **AI model**: set `openai_api_key` for model-written root-cause text and the chat bot. Without it the backend
  uses template text and the chat bot says it cannot reach a model.
- **Uploaded files** on the Data Quality page are kept on the instance disk (`data/uploads`).
- **AWS Free plan**: defaults fit it (`m7i-flex.large`, `db.t4g.micro`, 1-day backups, gp2). On a Paid plan you can
  set `instance_type`, `db_backup_retention_days = 7` and `db_storage_type = "gp3"` in `terraform.tfvars`.
- **Cost**: EC2 + RDS run all the time; `terraform destroy` removes everything
  (with `db_skip_final_snapshot = true` the database is deleted without a snapshot).

## HTTPS website from this instance

nginx on the instance serves the built frontend and forwards `/api/` to the backend on 127.0.0.1:8000, so the
app is one address. It gets a free **Let's Encrypt** certificate for `web_domain` and renews it twice a day;
port 80 only redirects to HTTPS and answers the certificate checks. The frontend on Amplify forwards `/api` here.

1. In `terraform.tfvars` set `web_cidr = "0.0.0.0/0"` (Let's Encrypt must reach port 80), then `terraform apply`.
   `web_domain` defaults to `<ip with dashes>.sslip.io`, a free name that always points at the Elastic IP; set it
   to your own domain once its DNS points at the IP.
2. Publish the frontend, and again after every frontend change:

```powershell
cd infra\backend
.\web-deploy.ps1          # npm build, upload dist + web.sh to the docs bucket, run web.sh on the instance
```

`terraform output -raw web_url` is the address (`https://...`).

## Moving an existing local state to S3 (once)

If `terraform.tfstate` is still in this folder (state from before it moved to S3):

```powershell
cd infra\backend
terraform init -migrate-state -backend-config="bucket=impactmesh-tfstate-<account id>" -backend-config="key=backend/terraform.tfstate" -backend-config="region=ap-south-1"
```

Answer `yes` to copy it. After that the pipeline and every PC share the same state.

## Updating the backend

Pushing a change under `backend/`, `infra/backend/` or `docs/` to `main` runs the backend jobs of
`.github/workflows/deploy.yml` (tests, then this update, then `web.sh` so the HTTPS website is
always in place). It needs only the GitHub
secrets `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`: it reads `instance_id` and `docs_bucket` from this
Terraform state in S3, so a rebuilt instance is picked up by itself. By hand: push, then from `infra\backend`:

```powershell
.\backend-deploy.ps1      # upload knowledge + docs/, then git pull + update.sh on the instance (SSM)
```

It pulls `main`, installs changed packages, syncs the knowledge documents, restarts the four services and waits
for `/api/health`. The instance keeps this repo in `/opt/impactmesh` and runs `backend/` from it; both
the pipeline and the script point it at this repo first (`git remote set-url`), so an instance cloned from an
earlier repo follows along without a rebuild.
