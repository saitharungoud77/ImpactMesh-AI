# Frontend on AWS (Terraform, Amplify Hosting)

Creates an **AWS Amplify Hosting** app for the built React app: HTTPS at
`https://main.<app id>.amplifyapp.com`, served worldwide through CloudFront that Amplify runs. Amplify also
forwards `/api/*` to the backend, so the app works on one address with no CORS setup.

Why Amplify and not our own CloudFront distribution: AWS refused CloudFront distributions on this new account
("account must be verified"; support asked for a longer period of usage first). Amplify runs the CloudFront part
itself. The previous S3 + CloudFront version is in `backups/ImpactMesh-amplify-20261214/`.

| Resource | What it is |
|---|---|
| `terraform_remote_state` (read only) | The backend's `web_domain`, from the backend state in the same bucket |
| `aws_amplify_app` | The site, with two rules: `/api/<*>` proxied to the backend, app addresses served `index.html` |
| `aws_amplify_branch` (`main`) | The published version; its name is the first part of the address |

## Deploy (automatic, GitHub pipeline)

The frontend jobs of `.github/workflows/deploy.yml` run on every push to `main` that changes `frontend/` or
`infra/frontend/`: lint, test and build, then
`terraform apply` (creates the Amplify app and branch if they do not exist, adopts one made by hand) and
publishes the build to Amplify, waiting until it is live. Pull requests only lint and build. You can also start
it by hand: GitHub, **Actions > Deploy > Run workflow** (runs both parts).

### One-time setup

1. Your AWS user needs Amplify permissions (for example the managed policy `AdministratorAccess-Amplify`) and S3.
2. A bucket for the Terraform state, so your PC and the pipeline share one state (PowerShell):

```powershell
$env:AWS_PAGER = ""
$acct = aws sts get-caller-identity --query Account --output text
$state = "impactmesh-tfstate-$acct"
aws s3api create-bucket --bucket $state --region ap-south-1 --create-bucket-configuration LocationConstraint=ap-south-1
aws s3api put-bucket-versioning --bucket $state --versioning-configuration Status=Enabled
aws s3api put-public-access-block --bucket $state --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
cd infra\frontend
terraform init -migrate-state -backend-config="bucket=$state" -backend-config="key=frontend/terraform.tfstate" -backend-config="region=ap-south-1"
```

   Answer `yes` if it asks to copy an existing local state to S3. On another PC, or after moving the folder,
   the same `terraform init` (without `-migrate-state`) connects to the state already in S3.
3. In GitHub, **Settings > Secrets and variables > Actions**:

| Kind | Name | Value |
|---|---|---|
| Secret | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | An AWS user with Amplify + S3 permissions |
| Variable | `AWS_REGION` (optional) | Default `ap-south-1` |

That is all. The pipeline finds the state bucket from the account id (`impactmesh-tfstate-<account id>`), and
Terraform reads the backend's HTTPS name (`web_domain`) from the backend state in the same bucket
(`terraform_remote_state`). Until the two secrets exist the pipeline only lints, tests and builds.

## Deploy by hand (optional)

```powershell
cd infra\frontend
Copy-Item terraform.tfvars.example terraform.tfvars   # optional; every value has a default
terraform apply
.\deploy.ps1                                          # npm build, zip dist, publish to Amplify, wait
```

`terraform output -raw app_url` is the address to open.

## Notes

- `/api` is forwarded to `https://<backend_domain>/api/`: nginx on the instance, with a Let's Encrypt certificate.
- The live investigation view keeps a long connection open; if Amplify's proxy closes it early, the page still
  shows the result when the investigation finishes (refresh).
- `.env` (`VITE_PROXY_TARGET`) is only for `npm run dev`; the built app calls `/api` on its own address.
- A custom domain: add an `aws_amplify_domain_association`; Amplify issues the HTTPS certificate.
- `terraform destroy` removes the Amplify app.
