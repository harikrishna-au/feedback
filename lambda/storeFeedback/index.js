const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "AnonymousFeedback";

exports.handler = async (event) => {
  try {
    // Parse input
    const body = typeof event.body === "string" ? JSON.parse(event.body) : event;
    const { feedbackText, timestamp } = body;

    // Validate input
    if (!feedbackText || typeof feedbackText !== "string" || feedbackText.trim().length === 0) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          success: false,
          error: "Feedback text is required and must be non-empty",
        }),
      };
    }

    // Generate unique ID
    const feedbackId = uuidv4();
    const createdAt = new Date(timestamp).toISOString();

    // Store in DynamoDB
    const command = new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        feedbackId,
        feedbackText: feedbackText.trim(),
        timestamp,
        createdAt,
      },
    });

    await docClient.send(command);

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        feedbackId,
      }),
    };
  } catch (error) {
    console.error("Error storing feedback:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: "Failed to store feedback",
      }),
    };
  }
};
