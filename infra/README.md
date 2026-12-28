# Infrastructure (AWS CDK, TypeScript)

Static hosting for `sayagos.tech`: S3 (private) + CloudFront (OAC) + Route 53 + ACM, plus an IAM role GitHub Actions assumes through OIDC.
Region: `us-east-1` (required for CloudFront certificates).

| Resource | Notes |
| --- | --- |
| Route 53 hosted zone | `sayagos.tech` |
| ACM certificate | apex + `www`, DNS-validated |
| S3 bucket | private, SSE-S3, `enforceSSL`, versioned, old versions expire after 30 days |
| CloudFront | OAC, HTTP/2+3, `PriceClass_100`, A/AAAA aliases for apex and `www` |
| CloudFront Function | `www` → apex (301); extensionless paths → `/index.html` (SPA fallback for `/es/blog`, …) |
| Response headers policy | HSTS, nosniff, `X-Frame-Options: SAMEORIGIN`, Referrer-Policy, Permissions-Policy, CSP (allows EmailJS + Google Fonts) |
| IAM role | assumable only by `repo:Faridsz0605/portfolio-3d:ref:refs/heads/main`; `s3:ListBucket/PutObject/DeleteObject` on the bucket, `cloudfront:CreateInvalidation` on the distribution |

## Deploy (manual, rare)

CI only runs `cdk synth`. Infrastructure is deployed by hand because it almost never changes.

```bash
pnpm install                      # from the repo root
cd infra
aws login                         # or any way to get credentials
pnpm exec cdk bootstrap aws://<ACCOUNT_ID>/us-east-1   # once per account/region
pnpm exec cdk deploy
```

If the account already has a GitHub OIDC provider (only one per account is allowed):

```bash
pnpm exec cdk deploy -c githubOidcProviderArn=arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com
```

### Nameservers (manual step, important)

The ACM certificate is validated through DNS in the new hosted zone, so the deploy **waits** until the domain actually delegates to Route 53.

1. Start `cdk deploy`.
2. As soon as the hosted zone `sayagos.tech` exists (Route 53 console, ~1 min), copy its 4 NS records.
3. At the registrar, replace the nameservers with those 4 values.
4. The deploy continues once validation succeeds (usually minutes, can take longer while DNS propagates).

Before switching, recreate any other DNS records you need (e.g. MX for email) in the new zone, or they stop working. Keep Hostinger hosting until the CloudFront site is verified; turn it off afterwards.

## GitHub configuration

From the stack outputs (`DeployRoleArn`, `BucketName`, `DistributionId`):

| Where | Name | Value |
| --- | --- | --- |
| Secret | `AWS_ROLE_ARN` | `DeployRoleArn` |
| Variable | `S3_BUCKET` | `BucketName` |
| Variable | `CLOUDFRONT_DISTRIBUTION_ID` | `DistributionId` |
| Secret | `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY` | from EmailJS |
| Variable | `VITE_FEATURE_SERVICES` | `false` (or `true`, see `docs/services.md`) |

## Verify after the first deploy

```bash
curl -sI https://sayagos.tech/es/blog | head -1          # 200 (SPA fallback)
curl -sI https://www.sayagos.tech/ | grep -i '^location'  # 301 → https://sayagos.tech/
curl -sI https://sayagos.tech/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type'
```
