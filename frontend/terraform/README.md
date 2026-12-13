# Frontend on AWS (Terraform)

Creates a private **S3 bucket** for the built React app and a **CloudFront** distribution that serves it over
HTTPS. CloudFront also forwards `/api/*` to the backend, so the app works on one address with no CORS setup.

| Resource | What it is |
|---|---|
| S3 bucket (private, encrypted) | The contents of `frontend/dist` |
| CloudFront distribution | HTTPS, caching for the site, no caching for `/api/*`, sign-in token and live events passed through |
| CloudFront function | Serves `index.html` for app addresses such as `/report/INV-1084` |
| Origin access control + bucket policy | Only this distribution can read the bucket |

> **Status:** AWS refused CloudFront on this account for now (new account; support asked for a longer period of
> usage first). Until then the site is served from the backend instance: see "Website from this instance" in
> `backend/terraform/README.md`. When CloudFront is allowed, `terraform apply` here and add the two secrets below.

## Deploy

Deploy the backend first (`backend/terraform`) and copy its `backend_origin_domain` output.

```powershell
cd frontend\terraform
Copy-Item terraform.tfvars.example terraform.tfvars   # set backend_origin_domain
terraform init
terraform validate
terraform apply
.\deploy.ps1                                          # npm build, upload to S3, clear CloudFront's cache
```

`terraform output -raw app_url` is the address to open. A new distribution takes 5-15 minutes to be ready.

## Publishing changes

Pushing to `main` does this automatically (see below). By hand: run `.\deploy.ps1` again after every frontend change. It uploads `dist`, keeps hashed files cached for a year,
keeps `index.html` always fresh and clears it from CloudFront's cache.

## Notes

- `frontend/.env` (`VITE_PROXY_TARGET`) is only for `npm run dev`; the built app calls `/api` on its own address.
- A custom domain needs an ACM certificate in `us-east-1` plus `aliases` and `viewer_certificate` changes.
- `terraform destroy` removes the bucket (with its files) and the distribution.

## Automatic deploys (GitHub Actions)

The workflow lives in `.github/workflows/deploy-frontend.yml` (GitHub only runs workflows from that folder).

`.github/workflows/deploy-frontend.yml` runs on every push to `main` that touches `frontend/`: `npm ci`,
lint and build, then it uploads `dist` to the bucket and clears `index.html` from CloudFront's cache.
Pull requests only lint and build.

Add these in GitHub, **Settings → Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Keys of a deploy-only IAM user (not your own keys) |
| `FRONTEND_BUCKET` | `terraform output -raw site_bucket` |
| `CLOUDFRONT_DISTRIBUTION_ID` | `terraform output -raw distribution_id` |

Optional variable `AWS_REGION` (default `ap-south-1`). The deploy user needs `s3:ListBucket`, `s3:PutObject`
and `s3:DeleteObject` on the bucket and `cloudfront:CreateInvalidation` on the distribution.
