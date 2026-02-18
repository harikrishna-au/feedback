import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { LambdaClient } from "@aws-sdk/client-lambda";

// AWS Region configuration
const AWS_REGION = process.env.AWS_REGION || "us-east-1";

// Force environment variables and prevent AWS SDK from using default credential chain
const awsConfig = {
  region: AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
  requestHandler: {
    requestTimeout: 30000,
  },
  // Disable credential chain to force using environment variables
  credentialDefaultProvider: () => ({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  }),
};

console.log('AWS Config Debug:', {
  region: AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID ? `${process.env.AWS_ACCESS_KEY_ID.substring(0, 8)}...` : 'NOT SET',
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ? 'SET' : 'NOT SET',
});

// DynamoDB Client
const dynamoDBClient = new DynamoDBClient(awsConfig);

// DynamoDB Document Client (for easier operations)
export const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

// Lambda Client
export const lambdaClient = new LambdaClient(awsConfig);

// Configuration constants
export const AWS_CONFIG = {
  region: AWS_REGION,
  accountId: "897722693257", // Explicit account ID
  dynamoDBTableName: process.env.DYNAMODB_TABLE_NAME || "AnonymousFeedback",
  lambdaStoreFeedback: process.env.LAMBDA_STORE_FEEDBACK || "storeFeedback",
  lambdaRetrieveFeedback: process.env.LAMBDA_RETRIEVE_FEEDBACK || "retrieveFeedback",
};
