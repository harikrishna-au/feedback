const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || "AnonymousFeedback";

exports.handler = async (event) => {
  try {
    // Scan DynamoDB table for all feedback records
    const command = new ScanCommand({
      TableName: TABLE_NAME,
    });

    const response = await docClient.send(command);

    // Sort by timestamp descending (newest first)
    const items = (response.Items || []).sort((a, b) => b.timestamp - a.timestamp);

    return {
      statusCode: 200,
      body: JSON.stringify({
        success: true,
        items,
      }),
    };
  } catch (error) {
    console.error("Error retrieving feedback:", error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        success: false,
        error: "Failed to retrieve feedback",
        items: [],
      }),
    };
  }
};
