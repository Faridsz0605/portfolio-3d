# Infrastructure (AWS CDK, TypeScript)

Hosting for `sayagos.tech`: AWS Amplify Hosting + Route 53 + ACM, plus an IAM role GitHub Actions assumes through OIDC. Region: `us-east-1`.

| Resource | Notes |
| --- | --- |
| Route 53 hosted zone | `sayagos.tech` |
| ACM certificate | apex + `www`, DNS-validated, attached to the Amplify domain |
| Amplify app + branch `main` | no Git connection; receives the built site from GitHub Actions |
| Amplify rules | `www` → apex (301); unknown paths → `404.html` / `es/404.html` with status 404 |
| Amplify headers | HSTS (1 day until the cutover is verified), nosniff, `X-Frame-Options`, Referrer-Policy, Permissions-Policy, CSP (allows EmailJS); `/assets/*` immutable |
| IAM role | only `repo:Faridsz0605/portfolio-3d:ref:refs/heads/main`; may only create and start deployments on that branch |
| AWS Budgets | email alert when actual or forecast monthly cost (whole account, **before credits**) passes 5 USD |
| Protection | stack termination protection |
| Chat agent | HTTP API (throttled), Lambda, DynamoDB table with TTL, private versioned S3 bucket (retained), 2-week log group. See [docs/agent.md](../docs/agent.md#first-deploy) |

Cost: Route 53 zone about 0.50 USD a month; Amplify charges per GB served and stored. **If the account is on the AWS Free plan, upgrade it before it expires**, or AWS closes the account and the site and DNS stop.

## Deploy (manual, rare)

CI only runs `cdk synth`. GitHub Actions only publishes files, with no stored AWS keys.

```bash
pnpm install                      # from the repo root
cd infra
aws login                         # or any way to get credentials
pnpm exec cdk bootstrap aws://<ACCOUNT_ID>/us-east-1   # once per account/region
pnpm exec cdk deploy
```

If the account already has a GitHub OIDC provider (only one per account is allowed), add `-c githubOidcProviderArn=arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com` to every `cdk deploy`.

Amplify rules apply at once, but **header changes (CSP, HSTS, cache) are served only after a new deployment**: run `gh workflow run deploy.yml` after `cdk deploy`.

## Moving sayagos.tech from Hostinger without downtime

Do the steps in order. The nameservers change **last but one**, after Amplify has been tested.

### 1. Copy the current DNS zone

Export the whole zone from hPanel and keep the file. It holds mail records (MX, SPF, DKIM, DMARC) that must move too. If there is a CAA record it must allow `amazon.com`. If DNSSEC is on, turn it off and wait for the DS record's TTL to expire.

### 2. Deploy the stack

`cdk deploy` **waits** for the certificate. Read the validation records in a second terminal and add both CNAMEs in Hostinger's DNS (name without the trailing `.sayagos.tech.`):

```bash
ARN=$(aws acm list-certificates --region us-east-1 \
  --query "CertificateSummaryList[?DomainName=='sayagos.tech'].CertificateArn" --output text)
aws acm describe-certificate --region us-east-1 --certificate-arn "$ARN" \
  --query 'Certificate.DomainValidationOptions[].ResourceRecord'
```

The old site stays online. ACM reuses the same CNAMEs if the stack is ever recreated in this account.

### 3. Fill the Route 53 zone

Amplify creates the apex `A` and the `www` `CNAME` itself. Add by hand:

- every non-web record from your copy (not the apex `ALIAS`/`A`/`AAAA`, not `www`, not `SOA`/`NS`);
- an apex `AAAA` alias to the same `*.cloudfront.net` name as the apex `A` (hosted zone id `Z2FDTNDATAQYW2`). Amplify does not add IPv6 at the apex. Update it if the domain is ever removed and added again in Amplify.

Check each record before switching:

```bash
ZONE=$(aws route53 list-hosted-zones-by-name --dns-name sayagos.tech --query 'HostedZones[0].Id' --output text)
aws route53 test-dns-answer --hosted-zone-id "$ZONE" --record-name sayagos.tech --record-type MX
```

### 4. Configure GitHub and merge

| Where | Name | Value (stack output) |
| --- | --- | --- |
| Secret | `AWS_ROLE_ARN` | `DeployRoleArn` |
| Variable | `AMPLIFY_APP_ID` | `AmplifyAppId` |
| Secret | `VITE_APP_EMAILJS_SERVICE_ID`, `VITE_APP_EMAILJS_TEMPLATE_ID`, `VITE_APP_EMAILJS_PUBLIC_KEY` | from EmailJS |

Merge to `main` and watch the Deploy workflow. To publish from your machine instead: `pnpm build && AMPLIFY_APP_ID=<id> bash scripts/deploy-amplify.sh`.

### 5. Test without touching the domain

Open the `AmplifyUrl` output. Then test the real domain name against Amplify's servers:

```bash
CF=<name>.cloudfront.net   # aws amplify get-domain-association --app-id <id> --domain-name sayagos.tech
IP=$(getent ahostsv4 "$CF" | awk 'NR==1{print $1}')

for p in / /es /es/blog /blog/mlops-field-notes /cv/farid-sayago-cv-en.pdf; do
  curl -s -o /dev/null -w "%{http_code} %{content_type} $p\n" --resolve "sayagos.tech:443:$IP" "https://sayagos.tech$p"
done
curl -sI --resolve "www.sayagos.tech:443:$IP" https://www.sayagos.tech/ | grep -iE '^(HTTP|location)'   # 301 → apex
curl -sI --resolve "sayagos.tech:443:$IP" https://sayagos.tech/ | grep -iE 'strict-transport|content-security|x-frame|x-content-type'
```

### 6. Switch the nameservers

In Hostinger, replace the nameservers with the four values from the `NameServers` output. Then open `/`, `/es` and a post, send and receive one email on the domain, and check that the Amplify domain reaches `AVAILABLE`.

**Rollback:** set the nameservers back to `ns1.dns-parking.com` and `ns2.dns-parking.com`.

The old site already sends a one-year HSTS header with `includeSubDomains`, so returning visitors require HTTPS either way. Both Hostinger and Amplify serve it.

### 7. After 7 stable days

- Turn off Hostinger **web hosting**. The domain stays registered there. **First check that email is not part of the hosting plan**, because mail still goes to `mx*.hostinger.com`.
- Remove the `ftp` record.
- In `lib/portfolio-site-stack.ts`, raise HSTS to `max-age=31536000` and run `cdk deploy`.
- Delete the unused `HOSTINGER_*` GitHub secrets.
