# AWS Backend Setup Guide

This guide walks you through setting up the AWS infrastructure for the Anonymous Feedback Collector application.

## Prerequisites

- AWS Account with appropriate permissions
- AWS CLI installed and configured
- Node.js 18+ installed
- Environment variables configured in `.env.local`

## Setup Steps

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your AWS credentials:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set:
- `AWS_REGION`: Your AWS region (e.g., `us-east-1`)
- `AWS_ACCESS_KEY_ID`: Your AWS access key
- `AWS_SECRET_ACCESS_KEY`: Your AWS secret key
- `ADMIN_USERNAME`: Admin username for the panel
- `ADMIN_PASSWORD`: Secure admin password
- `NEXTAUTH_SECRET`: Random secret for NextAuth (generate with `openssl rand -base64 32`)

### 2. Create DynamoDB Table

Run the setup script to create the DynamoDB table:

```bash
node scripts/setup-dynamodb.js
```

This creates a table named `AnonymousFeedback` with:
- Partition key: `feedbackId` (String)
- Billing mode: Pay-per-request (on-demand)

**Alternative: Manual Creation via AWS Console**

1. Go to DynamoDB in AWS Console
2. Click "Create table"
3. Table name: `AnonymousFeedback`
4. Partition key: `feedbackId` (String)
5. Use default settings
6. Click "Create table"

### 3. Deploy Lambda Functions

Make the deployment script executable and run it:

```bash
chmod +x scripts/deploy-lambdas.sh
./scripts/deploy-lambdas.sh
```

This script will:
1. Create an IAM role for Lambda execution (if it doesn't exist)
2. Attach necessary policies for DynamoDB access
3. Deploy both Lambda functions:
   - `storeFeedback`: Stores feedback in DynamoDB
   - `retrieveFeedback`: Retrieves all feedback from DynamoDB

**Alternative: Manual Deployment via AWS Console**

For each Lambda function (`storeFeedback` and `retrieveFeedback`):

1. Go to Lambda in AWS Console
2. Click "Create function"
3. Choose "Author from scratch"
4. Function name: `storeFeedback` (or `retrieveFeedback`)
5. Runtime: Node.js 20.x
6. Create a new role with basic Lambda permissions
7. Click "Create function"
8. In the function directory, run:
   ```bash
   cd lambda/storeFeedback  # or lambda/retrieveFeedback
   npm install
   zip -r function.zip .
   ```
9. Upload `function.zip` to the Lambda function
10. Add environment variable: `DYNAMODB_TABLE_NAME=AnonymousFeedback`
11. Attach DynamoDB permissions to the Lambda role:
    - Go to IAM → Roles → Your Lambda role
    - Add inline policy with DynamoDB permissions (PutItem, GetItem, Scan, Query)

### 4. Configure Lambda Function URLs (Optional)

If you want to invoke Lambda functions directly via HTTPS:

1. Go to each Lambda function in AWS Console
2. Click "Configuration" → "Function URL"
3. Click "Create function URL"
4. Auth type: AWS_IAM (or NONE for testing)
5. Save the function URL
6. Update your Next.js API routes to use these URLs

### 5. Verify Setup

Test the DynamoDB table:

```bash
aws dynamodb describe-table --table-name AnonymousFeedback --region us-east-1
```

Test the Lambda functions:

```bash
# Test storeFeedback
aws lambda invoke \
  --function-name storeFeedback \
  --payload '{"feedbackText":"Test feedback","timestamp":1234567890}' \
  --region us-east-1 \
  response.json

cat response.json

# Test retrieveFeedback
aws lambda invoke \
  --function-name retrieveFeedback \
  --region us-east-1 \
  response.json

cat response.json
```

## IAM Permissions Required

Your AWS user/role needs these permissions:

### For DynamoDB Setup:
- `dynamodb:CreateTable`
- `dynamodb:DescribeTable`

### For Lambda Deployment:
- `lambda:CreateFunction`
- `lambda:UpdateFunctionCode`
- `lambda:GetFunction`
- `iam:CreateRole`
- `iam:AttachRolePolicy`
- `iam:PutRolePolicy`
- `iam:GetRole`

### For Lambda Execution Role:
- `dynamodb:PutItem`
- `dynamodb:GetItem`
- `dynamodb:Scan`
- `dynamodb:Query`
- `logs:CreateLogGroup`
- `logs:CreateLogStream`
- `logs:PutLogEvents`

## Troubleshooting

### DynamoDB Table Creation Fails

- Check AWS credentials are correct
- Verify IAM permissions for DynamoDB
- Ensure table doesn't already exist with a different configuration

### Lambda Deployment Fails

- Ensure AWS CLI is installed: `aws --version`
- Check IAM permissions for Lambda and IAM operations
- Verify the Lambda execution role has DynamoDB permissions
- Check CloudWatch Logs for Lambda execution errors

### Lambda Functions Can't Access DynamoDB

- Verify the Lambda execution role has DynamoDB permissions
- Check the `DYNAMODB_TABLE_NAME` environment variable is set correctly
- Ensure the DynamoDB table exists in the same region as Lambda

### Next.js Can't Invoke Lambda Functions

- Verify AWS credentials in `.env.local`
- Check Lambda function names match environment variables
- Ensure the IAM user has `lambda:InvokeFunction` permission
- Check CloudWatch Logs for detailed error messages

## Cost Considerations

This setup uses AWS Free Tier eligible services:

- **DynamoDB**: 25 GB storage, 25 read/write capacity units (free tier)
- **Lambda**: 1M free requests per month, 400,000 GB-seconds compute time
- **CloudWatch Logs**: 5 GB ingestion, 5 GB storage (free tier)

For low-traffic applications, this should remain within free tier limits.

## Security Best Practices

1. **Never commit `.env.local`** - It contains sensitive credentials
2. **Use IAM roles** instead of access keys when possible (e.g., on EC2)
3. **Rotate credentials** regularly
4. **Use AWS Secrets Manager** for production deployments
5. **Enable CloudWatch Logs** for monitoring and debugging
6. **Set up CloudWatch Alarms** for error rates and costs
7. **Use VPC** for Lambda functions in production (optional)

## Next Steps

After completing the AWS setup:

1. Start the Next.js development server: `npm run dev`
2. Test the feedback form at `http://localhost:3000/feedback`
3. Test the admin panel at `http://localhost:3000/admin`
4. Generate a QR code in the admin panel
5. Deploy to Vercel or your preferred hosting platform

## Production Deployment

For production:

1. Use AWS Secrets Manager for credentials
2. Set up proper IAM roles and policies
3. Enable CloudWatch monitoring and alarms
4. Configure Lambda function URLs with proper authentication
5. Set up API Gateway for better control (optional)
6. Enable DynamoDB point-in-time recovery
7. Set up CloudWatch Logs retention policies
8. Configure CORS properly for your domain
