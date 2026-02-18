#!/bin/bash

# Script to deploy Lambda functions for Anonymous Feedback Collector
# 
# Prerequisites:
# - AWS CLI installed and configured
# - AWS credentials with Lambda and IAM permissions
# - Lambda execution role created (or this script will guide you)
#
# Usage: ./scripts/deploy-lambdas.sh

set -e

# Load environment variables
if [ -f .env.local ]; then
  export $(cat .env.local | grep -v '^#' | xargs)
fi

AWS_REGION=${AWS_REGION:-us-east-1}
LAMBDA_ROLE_NAME="AnonymousFeedbackLambdaRole"

echo "==================================="
echo "Lambda Deployment Script"
echo "==================================="
echo ""

# Function to check if Lambda role exists
check_lambda_role() {
  aws iam get-role --role-name $LAMBDA_ROLE_NAME --region $AWS_REGION 2>/dev/null
}

# Function to create Lambda execution role
create_lambda_role() {
  echo "Creating Lambda execution role..."
  
  # Create trust policy
  cat > /tmp/trust-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "lambda.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF

  # Create role
  aws iam create-role \
    --role-name $LAMBDA_ROLE_NAME \
    --assume-role-policy-document file:///tmp/trust-policy.json \
    --region $AWS_REGION

  # Attach basic Lambda execution policy
  aws iam attach-role-policy \
    --role-name $LAMBDA_ROLE_NAME \
    --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole \
    --region $AWS_REGION

  # Create and attach DynamoDB policy
  cat > /tmp/dynamodb-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:Scan",
        "dynamodb:Query"
      ],
      "Resource": "arn:aws:dynamodb:${AWS_REGION}:*:table/${DYNAMODB_TABLE_NAME}"
    }
  ]
}
EOF

  aws iam put-role-policy \
    --role-name $LAMBDA_ROLE_NAME \
    --policy-name DynamoDBAccess \
    --policy-document file:///tmp/dynamodb-policy.json \
    --region $AWS_REGION

  echo "✓ Lambda role created: $LAMBDA_ROLE_NAME"
  
  # Wait for role to be available
  echo "Waiting for role to propagate..."
  sleep 10
}

# Function to deploy a Lambda function
deploy_lambda() {
  local FUNCTION_NAME=$1
  local LAMBDA_DIR="lambda/$FUNCTION_NAME"
  
  echo ""
  echo "Deploying $FUNCTION_NAME..."
  
  # Install dependencies
  cd $LAMBDA_DIR
  npm install --production
  
  # Create deployment package
  zip -r function.zip . -x "*.git*" "*.DS_Store"
  
  # Get role ARN
  ROLE_ARN=$(aws iam get-role --role-name $LAMBDA_ROLE_NAME --query 'Role.Arn' --output text --region $AWS_REGION)
  
  # Check if function exists
  if aws lambda get-function --function-name $FUNCTION_NAME --region $AWS_REGION 2>/dev/null; then
    # Update existing function
    echo "Updating existing function..."
    aws lambda update-function-code \
      --function-name $FUNCTION_NAME \
      --zip-file fileb://function.zip \
      --region $AWS_REGION
  else
    # Create new function
    echo "Creating new function..."
    aws lambda create-function \
      --function-name $FUNCTION_NAME \
      --runtime nodejs20.x \
      --role $ROLE_ARN \
      --handler index.handler \
      --zip-file fileb://function.zip \
      --timeout 30 \
      --memory-size 256 \
      --environment "Variables={DYNAMODB_TABLE_NAME=${DYNAMODB_TABLE_NAME}}" \
      --region $AWS_REGION
  fi
  
  # Clean up
  rm function.zip
  cd ../..
  
  echo "✓ $FUNCTION_NAME deployed successfully"
}

# Main deployment flow
echo "Step 1: Checking Lambda execution role..."
if check_lambda_role > /dev/null 2>&1; then
  echo "✓ Lambda role exists: $LAMBDA_ROLE_NAME"
else
  create_lambda_role
fi

echo ""
echo "Step 2: Deploying Lambda functions..."
deploy_lambda "storeFeedback"
deploy_lambda "retrieveFeedback"

echo ""
echo "==================================="
echo "✓ Deployment Complete!"
echo "==================================="
echo ""
echo "Lambda functions deployed:"
echo "  - storeFeedback"
echo "  - retrieveFeedback"
echo ""
echo "Next steps:"
echo "  1. Update .env.local with Lambda function names if different"
echo "  2. Test the functions using AWS Console or CLI"
echo "  3. Run 'npm run dev' to start the Next.js application"
