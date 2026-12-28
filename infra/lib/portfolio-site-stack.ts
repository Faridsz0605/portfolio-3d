import * as cdk from "aws-cdk-lib";
import * as amplify from "aws-cdk-lib/aws-amplify";
import * as budgets from "aws-cdk-lib/aws-budgets";
import * as acm from "aws-cdk-lib/aws-certificatemanager";
import * as iam from "aws-cdk-lib/aws-iam";
import * as route53 from "aws-cdk-lib/aws-route53";
import { Construct } from "constructs";

import { PortfolioAgent } from "./portfolio-agent";

export interface PortfolioSiteStackProps extends cdk.StackProps {
  domainName: string;
  githubRepo: string; // "owner/repo"
  githubBranch: string;
  budgetAlertEmail: string;
  existingGithubOidcProviderArn?: string;
}

const csp = (chatOrigin: string) => [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data:",
  `connect-src 'self' https://api.emailjs.com ${chatOrigin}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const header = (key: string, value: string) => ({ key, value });

// Amplify reads this as YAML; JSON is valid YAML and needs no hand-made quoting.
const customHeaders = (chatOrigin: string) => JSON.stringify({
  customHeaders: [
    {
      pattern: "**/*",
      headers: [
        // Short on purpose so a bad cutover is not cached by browsers.
        // Raise to max-age=31536000 once sayagos.tech is verified on Amplify.
        header("Strict-Transport-Security", "max-age=86400"),
        header("X-Content-Type-Options", "nosniff"),
        header("X-Frame-Options", "SAMEORIGIN"),
        header("Referrer-Policy", "strict-origin-when-cross-origin"),
        header("Permissions-Policy", "camera=(), microphone=(), geolocation=()"),
        header("Content-Security-Policy", csp(chatOrigin)),
      ],
    },
    {
      pattern: "/assets/*", // file names carry a content hash
      headers: [header("Cache-Control", "public, max-age=31536000, immutable")],
    },
  ],
});

export class PortfolioSiteStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: PortfolioSiteStackProps) {
    super(scope, id, props);

    const { domainName } = props;

    // DNS. The registrar's nameservers are pointed at the NS output by hand.
    const zone = new route53.PublicHostedZone(this, "Zone", { zoneName: domainName });

    // Validated by DNS records (copied to the old DNS provider before the cutover).
    const certificate = new acm.Certificate(this, "Certificate", {
      domainName,
      subjectAlternativeNames: [`www.${domainName}`],
      validation: acm.CertificateValidation.fromDns(zone),
    });

    const agent = new PortfolioAgent(this, "Agent", { siteUrl: `https://${domainName}` });

    // Amplify Hosting without a Git connection: GitHub Actions uploads the built
    // site, so nothing is published unless CI passed.
    const site = new amplify.CfnApp(this, "Site", {
      name: domainName,
      platform: "WEB",
      customHeaders: customHeaders(agent.origin),
      customRules: [
        { source: `https://www.${domainName}`, target: `https://${domainName}`, status: "301" },
        // Amplify serves /about from about.html on its own. These apply only when
        // no file matches, and keep the URL with a real 404 status.
        { source: "/es/<*>", target: "/es/404.html", status: "404-200" },
        { source: "/<*>", target: "/404.html", status: "404-200" },
      ],
    });

    const branch = new amplify.CfnBranch(this, "Branch", {
      appId: site.attrAppId,
      branchName: props.githubBranch,
      stage: "PRODUCTION",
      enableAutoBuild: false,
    });

    new amplify.CfnDomain(this, "Domain", {
      appId: site.attrAppId,
      domainName,
      certificateSettings: {
        certificateType: "CUSTOM",
        customCertificateArn: certificate.certificateArn,
      },
      subDomainSettings: ["", "www"].map((prefix) => ({
        prefix,
        branchName: branch.attrBranchName,
      })),
    });

    // Email alert when the account's monthly cost (actual or forecast) passes 5 USD.
    // Credits are excluded: with them the cost reads 0 until they run out.
    new budgets.CfnBudget(this, "MonthlyBudget", {
      budget: {
        budgetType: "COST",
        timeUnit: "MONTHLY",
        budgetLimit: { amount: 5, unit: "USD" },
        costTypes: { includeCredit: false },
      },
      notificationsWithSubscribers: ["ACTUAL", "FORECASTED"].map((notificationType) => ({
        notification: {
          notificationType,
          comparisonOperator: "GREATER_THAN",
          threshold: 100,
          thresholdType: "PERCENTAGE",
        },
        subscribers: [{ subscriptionType: "EMAIL", address: props.budgetAlertEmail }],
      })),
    });

    // GitHub Actions deploy role (OIDC, main branch only).
    const oidcHost = "token.actions.githubusercontent.com";
    const provider = props.existingGithubOidcProviderArn
      ? iam.OpenIdConnectProvider.fromOpenIdConnectProviderArn(
          this,
          "GithubOidc",
          props.existingGithubOidcProviderArn,
        )
      : new iam.OpenIdConnectProvider(this, "GithubOidc", {
          url: `https://${oidcHost}`,
          clientIds: ["sts.amazonaws.com"],
        });

    const deployRole = new iam.Role(this, "GithubDeployRole", {
      description: `GitHub Actions deploy for ${props.githubRepo}@${props.githubBranch}`,
      maxSessionDuration: cdk.Duration.hours(1),
      assumedBy: new iam.WebIdentityPrincipal(provider.openIdConnectProviderArn, {
        StringEquals: {
          [`${oidcHost}:aud`]: "sts.amazonaws.com",
          [`${oidcHost}:sub`]: `repo:${props.githubRepo}:ref:refs/heads/${props.githubBranch}`,
        },
      }),
    });

    deployRole.addToPolicy(
      new iam.PolicyStatement({
        actions: ["amplify:CreateDeployment", "amplify:StartDeployment", "amplify:GetJob"],
        resources: [branch.attrArn, `${branch.attrArn}/*`],
      }),
    );

    new cdk.CfnOutput(this, "AmplifyAppId", { value: site.attrAppId });
    new cdk.CfnOutput(this, "AmplifyUrl", {
      value: `https://${props.githubBranch}.${site.attrDefaultDomain}`,
    });
    new cdk.CfnOutput(this, "DeployRoleArn", { value: deployRole.roleArn });
    new cdk.CfnOutput(this, "NameServers", { value: cdk.Fn.join(", ", zone.hostedZoneNameServers!) });
  }
}
