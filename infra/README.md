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
| Response headers policy | HSTS (1 day, apex only until the cutover is verified), nosniff, `X-Frame-Options: SAMEORIGIN`, Referrer-Policy, Permissions-Policy, CSP (allows EmailJS + Google Fonts) |
| AWS Budgets | email alert when actual or forecast monthly cost (whole account) passes 5 USD |
| Protection | stack termination protection; the S3 bucket is retained |
| IAM role | assumable only by `repo:Faridsz0605/portfolio-3d:ref:refs/heads/main`; `s3:ListBucket/PutObject/DeleteObject` on the bucket, `cloudfront:CreateInvalidation` on the distribution |

## Deploy (manual, rare)

CI only runs `cdk synth`. Infrastructure is deployed by hand because it almost never changes. GitHub Actions only publishes files, through OIDC, with no stored AWS keys.

```bash
pnpm install                      # from the repo root
cd infra
aws login                         # or any way to get credentials
pnpm exec cdk bootstrap aws://<ACCOUNT_ID>/us-east-1   # once per account/region
pnpm exec cdk deploy
```

If the account already has a GitHub OIDC provider (only one per account is allowed), add `-c githubOidcProviderArn=arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com` to every `cdk deploy`.

## Moving sayagos.tech from Hostinger without downtime

Do the steps in order. The nameservers change **last but one**, after CloudFront has been tested.

### 1. Copy the current DNS zone

Export **every** record from hPanel (Domains → DNS / Nameservers) and keep the copy. These were visible from public DNS when this was written; hPanel is the source of truth and may hold more.

| Name | Type | Value | Copy to Route 53 |
| --- | --- | --- | --- |
| apex | MX | `5 mx1.hostinger.com`, `10 mx2.hostinger.com` | yes |
| apex | TXT | `v=spf1 include:_spf.mail.hostinger.com ~all` and `openai-domain-verification=…` (one record, two values) | yes |
| `_dmarc` | TXT | `v=DMARC1; p=none` | yes |
| `hostingermail-a._domainkey`, `-b`, `-c` | CNAME | `hostingermail-{a,b,c}.dkim.mail.hostinger.com` | yes |
| `autodiscover`, `autoconfig` | CNAME | `{autodiscover,autoconfig}.mail.hostinger.com` | yes |
| `ftp` | A | Hostinger FTP server | only while Hostinger hosting is kept |
| apex, `www` | A / AAAA / CNAME | the old website | **no**, the stack creates these |

No CAA records were present. If you find one, it must allow `amazon.com`, or the certificate is never issued.

If DNSSEC is on (there was no DS record), turn it off and wait for the DS record's TTL to expire before going further.

### 2. Deploy the stack from the branch

Run the commands above. `cdk deploy` then **waits** for the certificate. In a second terminal, read the validation records:

```bash
ARN=$(aws acm list-certificates --region us-east-1 --certificate-statuses PENDING_VALIDATION \
  --query "CertificateSummaryList[?DomainName=='sayagos.tech'].CertificateArn" --output text)
aws acm describe-certificate --region us-east-1 --certificate-arn "$ARN" \
  --query 'Certificate.DomainValidationOptions[].ResourceRecord'
```

Add both CNAMEs in **Hostinger's** DNS (hPanel usually wants the name without the trailing `.sayagos.tech.`). The deploy finishes once the certificate is issued, and the old site stays online. The stack also writes the same CNAMEs into the Route 53 zone, so renewals keep working after the switch.

### 3. Fill the Route 53 zone

When the stack is done, create the records marked "yes" above in the `sayagos.tech` hosted zone. Check each one against your copy:

```bash
ZONE=$(aws route53 list-hosted-zones-by-name --dns-name sayagos.tech --query 'HostedZones[0].Id' --output text)
aws route53 test-dns-answer --hosted-zone-id "$ZONE" --record-name sayagos.tech --record-type MX
```

### 4. Configure GitHub, merge, let the first deploy fill S3

From the stack outputs (`DeployRoleArn`, `BucketName`, `DistributionId`):

| Where | Name | Value |
| --- | --- | --- |
| Secret | `AWS_ROLE_ARN` | `DeployRoleArn` |
| Variable | `S3_BUCKET` | `BucketName` |
| Variable | `CLOUDFRONT_DISTRIBUTION_ID` | `DistributionId` |
| Secret | `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY` | from EmailJS |
| Variable | `VITE_FEATURE_SERVICES` | `false` (or `true`, see `docs/services.md`) |

Then merge to `main` and watch the Deploy workflow.

### 5. Test CloudFront without touching the domain

```bash
CF=<DistributionDomain>   # stack output, dxxxx.cloudfront.net
IP=$(getent ahostsv4 "$CF" | awk 'NR==1{print $1}')

for p in / /es /es/blog /blog/mlops-field-notes /cv/farid-sayago-cv-en.pdf; do
  curl -s -o /dev/null -w "%{http_code} %{content_type} $p\n" --resolve "sayagos.tech:443:$IP" "https://sayagos.tech$p"
done
curl -sI --resolve "www.sayagos.tech:443:$IP" https://www.sayagos.tech/ | grep -iE '^(HTTP|location)'   # 301 → apex
curl -sI --resolve "sayagos.tech:443:$IP" https://sayagos.tech/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type'
aws s3api get-public-access-block --bucket <BucketName>                                                 # all four true
```

### 6. Switch the nameservers

In Hostinger, replace the nameservers with the four values from the `NameServers` output. Then open `/`, `/es` and a post, and send and receive one email on the domain.

**Rollback:** set the nameservers back to `ns1.dns-parking.com` and `ns2.dns-parking.com`.

The old site already sends a one-year HSTS header with `includeSubDomains`, so returning visitors require HTTPS either way. Both Hostinger and CloudFront serve it.

### 7. After 7 stable days

- Turn off Hostinger **web hosting**. The domain stays registered there. **First check that email is not part of the hosting plan**, because mail still goes to `mx*.hostinger.com`.
- In `lib/portfolio-site-stack.ts`, raise HSTS to `cdk.Duration.days(365)` and run `cdk deploy`.
- Delete the unused `HOSTINGER_*` GitHub secrets.
