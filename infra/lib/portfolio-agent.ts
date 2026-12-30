import * as path from "path";

import * as cdk from "aws-cdk-lib";
import * as apigw from "aws-cdk-lib/aws-apigatewayv2";
import { HttpLambdaIntegration } from "aws-cdk-lib/aws-apigatewayv2-integrations";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as iam from "aws-cdk-lib/aws-iam";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as logs from "aws-cdk-lib/aws-logs";
import * as s3 from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";

// The only models the chat may call, and so the only ones it can spend on.
// The same list is in agent/providers.mjs (a test compares them).
const BEDROCK_MODELS = ["us.amazon.nova-micro-v1:0", "amazon.nova-micro-v1:0", "openai.gpt-oss-20b-1:0"];
// Where a "us." profile may send a call; the role needs the model in each of them.
const US_PROFILE_REGIONS = ["us-east-1", "us-east-2", "us-west-2"];

/**
 * The chat agent behind POST /api/chat (see docs/agent.md).
 * The browser calls API Gateway directly: only then is the source IP the visitor's
 * own, which the per-visitor limit depends on.
 */
export class PortfolioAgent extends Construct {
  /** e.g. https://abc123.execute-api.us-east-1.amazonaws.com */
  readonly origin: string;

  constructor(scope: Construct, id: string, props: { siteUrl: string }) {
    super(scope, id);
    const stack = cdk.Stack.of(this);

    // Private knowledge, uploaded by hand with `pnpm kb:push`. Versions allow rollback.
    const knowledge = new s3.Bucket(this, "Knowledge", {
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      lifecycleRules: [{ noncurrentVersionExpiration: cdk.Duration.days(90) }],
    });

    // Daily message counters. Keys hold a keyed hash of the IP, never the IP.
    const limits = new dynamodb.Table(this, "Limits", {
      partitionKey: { name: "pk", type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      timeToLiveAttribute: "expiresAt",
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const chat = new lambda.Function(this, "Chat", {
      // Plain ES modules; the AWS SDK comes with the runtime.
      code: lambda.Code.fromAsset(path.join(__dirname, "../../agent")),
      handler: "index.handler",
      runtime: lambda.Runtime.NODEJS_24_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 256,
      timeout: cdk.Duration.seconds(20),
      logGroup: new logs.LogGroup(this, "ChatLogs", {
        retention: logs.RetentionDays.TWO_WEEKS,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
      environment: {
        TABLE_NAME: limits.tableName,
        KNOWLEDGE_BUCKET: knowledge.bucketName,
        SITE_URL: props.siteUrl,
      },
    });
    limits.grant(chat, "dynamodb:UpdateItem");
    chat.addToRolePolicy(
      new iam.PolicyStatement({ actions: ["s3:GetObject"], resources: [knowledge.arnForObjects("knowledge.json")] }),
    );
    // Provider keys, the IP hash key and the optional config live in Parameter Store.
    chat.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["ssm:GetParameter"],
        resources: ["llm/*", "agent/*"].map((name) =>
          stack.formatArn({ service: "ssm", resource: "parameter", resourceName: `sayagos/${name}` }),
        ),
      }),
    );

    const modelArn = (model: string, region?: string) =>
      stack.formatArn({ service: "bedrock", region, account: "", resource: "foundation-model", resourceName: model });
    chat.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ["bedrock:InvokeModel"],
        resources: [
          ...new Set(
            BEDROCK_MODELS.flatMap((model) =>
              model.startsWith("us.")
                ? [
                    stack.formatArn({ service: "bedrock", resource: "inference-profile", resourceName: model }),
                    ...US_PROFILE_REGIONS.map((region) => modelArn(model.slice(3), region)),
                  ]
                : [modelArn(model, "us-east-1")],
            ),
          ),
        ],
      }),
    );

    const api = new apigw.HttpApi(this, "Api", {
      createDefaultStage: false,
      corsPreflight: {
        allowOrigins: [props.siteUrl],
        allowMethods: [apigw.CorsHttpMethod.POST],
        allowHeaders: ["content-type"],
        maxAge: cdk.Duration.days(1),
      },
    });
    api.addRoutes({
      path: "/api/chat",
      methods: [apigw.HttpMethod.POST],
      integration: new HttpLambdaIntegration("ChatIntegration", chat),
    });
    // A ceiling on cost whatever the Lambda's own limits do.
    new apigw.HttpStage(this, "Stage", {
      httpApi: api,
      stageName: "$default",
      autoDeploy: true,
      throttle: { rateLimit: 5, burstLimit: 10 },
    });

    this.origin = api.apiEndpoint;
    new cdk.CfnOutput(stack, "ChatApiUrl", { value: `${api.apiEndpoint}/api/chat` });
    new cdk.CfnOutput(stack, "KnowledgeBucketName", { value: knowledge.bucketName });
  }
}
