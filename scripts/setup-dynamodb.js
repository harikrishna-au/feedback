#!/usr/bin/env node

/**
 * Script to create the DynamoDB table for Anonymous Feedback Collector
 * 
 * Usage: node scripts/setup-dynamodb.js
 * 
 * Prerequisites:
 * - AWS credentials configured in .env.local
 * - AWS CLI installed (optional, for verification)
 */

const { DynamoDBClient, CreateTableCommand, DescribeTableCommand } = require("@aws-sdk/client-dynamodb");
require("dotenv").config({ path: ".env.local" });

const client = new DynamoDBClient({
  region: process.env.AWS_REGION || "us-east-1",
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
});

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "AnonymousFeedback";

async function createTable() {
  try {
    // Check if table already exists
    try {
      const describeCommand = new DescribeTableCommand({ TableName: TABLE_NAME });
      await client.send(describeCommand);
      console.log(`✓ Table "${TABLE_NAME}" already exists`);
      return;
    } catch (error) {
      if (error.name !== "ResourceNotFoundException") {
        throw error;
      }
      // Table doesn't exist, proceed with creation
    }

    // Create the table
    const createCommand = new CreateTableCommand({
      TableName: TABLE_NAME,
      KeySchema: [
        { AttributeName: "feedbackId", KeyType: "HASH" }, // Partition key
      ],
      AttributeDefinitions: [
        { AttributeName: "feedbackId", AttributeType: "S" },
      ],
      BillingMode: "PAY_PER_REQUEST", // On-demand billing
    });

    console.log(`Creating table "${TABLE_NAME}"...`);
    await client.send(createCommand);
    console.log(`✓ Table "${TABLE_NAME}" created successfully!`);
    console.log("\nTable configuration:");
    console.log(`  - Partition Key: feedbackId (String)`);
    console.log(`  - Billing Mode: PAY_PER_REQUEST`);
    console.log(`  - Region: ${process.env.AWS_REGION || "us-east-1"}`);
  } catch (error) {
    console.error("Error creating table:", error.message);
    process.exit(1);
  }
}

createTable();
