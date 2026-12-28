#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { PortfolioSiteStack } from "../lib/portfolio-site-stack";

const app = new cdk.App();

new PortfolioSiteStack(app, "PortfolioSiteStack", {
  // CloudFront certificates must live in us-east-1, so the whole stack does.
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: "us-east-1",
  },
  terminationProtection: true, // `cdk destroy` / stack deletion is refused
  domainName: "sayagos.tech",
  githubRepo: "Faridsz0605/portfolio-3d",
  githubBranch: "main",
  budgetAlertEmail: "farid.s.villa@gmail.com",
  // Set when the account already has a GitHub OIDC provider (only one per account is allowed):
  //   cdk deploy -c githubOidcProviderArn=arn:aws:iam::<acct>:oidc-provider/token.actions.githubusercontent.com
  existingGithubOidcProviderArn: app.node.tryGetContext("githubOidcProviderArn"),
});
