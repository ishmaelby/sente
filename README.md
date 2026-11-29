# Sente on AWS: Terraform + GitHub Actions CI/CD

**Course:** S26.CNW 2203 / NW 203 Cloud Computing, Universal Technology and Management University (UTAMU)

Sente is a personal expense manager that keeps every amount in Uganda Shillings (UGX). It works offline and installs on a phone. This repository moves Sente from source code to a live AWS website through a repeatable, automated process:

- **Infrastructure as Code:** Terraform creates a private S3 bucket, a CloudFront HTTPS distribution, remote state and a keyless deployment role.
- **CI:** every push and pull request runs the app tests, then `terraform fmt` and `terraform validate`.
- **CD:** every merge to `main` runs CI again, then `terraform plan/apply`. It uploads the new build to S3, clears the CloudFront cache and checks that the live site shows the new build ID.

```
GitHub repo ──push/PR──▶ CI (tests, fmt, validate)
     │
     └─merge to main──▶ Deploy: CI ▶ build (version + build ID) ▶ OIDC login to AWS
                                 ▶ terraform init/plan/apply (S3 state + lock)
                                 ▶ s3 sync ▶ CloudFront invalidation ▶ smoke test
Users ──HTTPS──▶ CloudFront ──OAC──▶ private S3 bucket (index.html, sw.js, icons…)
```

## Repository layout

| Path | Purpose |
|---|---|
| `app/` | Sente source: `index.html`, `sente-core.js` (logic), `sw.js` (offline), manifest, icons |
| `scripts/build.js` | Copies `app/` to `dist/` and stamps the version and build ID |
| `tests/` | Node.js tests (`npm test`): calculation tests and build/deployability tests |
| `infra/bootstrap/` | Run once by hand: state bucket, GitHub OIDC provider, deploy IAM role |
| `infra/app/` | Main Terraform configuration, applied by the pipeline: S3 + CloudFront |
| `.github/workflows/ci.yml` | CI workflow |
| `.github/workflows/deploy.yml` | Deployment workflow (approved branch: `main`) |

## One-time setup (summary; the project report has every click)

1. Install Git, Node.js 24, Terraform 1.10 or later and AWS CLI v2, then run `aws configure` with an admin IAM user.
2. Push this folder to a new GitHub repository.
3. Bootstrap:
   ```bash
   cd infra/bootstrap
   cp terraform.tfvars.example terraform.tfvars   # set github_repository = "OWNER/REPO"
   terraform init && terraform apply
   terraform output
   ```
4. In GitHub, open **Settings > Secrets and variables > Actions > Variables** and add `AWS_REGION`, `AWS_DEPLOY_ROLE_ARN` and `TF_STATE_BUCKET` with the output values.
5. Create the environment **Settings > Environments > production**. Optionally add required reviewers there.
6. Protect `main`: require a pull request and the CI checks to pass.
7. Push to `main`, or run **Actions > Deploy to AWS > Run workflow**. The website URL appears on the run summary.

## Local commands

```bash
npm test                         # 11 automated tests
npm run build                    # creates dist/ (version "local")
cd infra/app && terraform fmt -check && terraform init -backend=false && terraform validate
```

## Clean-up

```bash
cd infra/app && terraform init -backend-config="bucket=<state bucket>" && terraform destroy
cd ../bootstrap && terraform apply -var allow_state_bucket_destroy=true && terraform destroy
```

# Sente Expense Manager

**Group number: 4**