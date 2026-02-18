# Setup Checklist

Use this checklist to verify your Anonymous Feedback Collector setup is complete.

## ✅ Task 1: Initialize Next.js project with AWS backend setup

### Project Initialization
- [x] Next.js 14+ project created with TypeScript
- [x] Tailwind CSS configured
- [x] TypeScript configuration in place

### Dependencies Installed
- [x] AWS SDK (`@aws-sdk/client-dynamodb`, `@aws-sdk/client-lambda`, `@aws-sdk/lib-dynamodb`)
- [x] QR code library (`qrcode` with `@types/qrcode`)
- [x] NextAuth.js (`next-auth`)
- [x] Additional utilities (`bcryptjs`, `uuid`)

### Environment Configuration
- [x] `.env.example` template created
- [x] `.env.local` file created (needs user configuration)
- [ ] AWS credentials configured in `.env.local`
- [ ] Admin credentials set in `.env.local`
- [ ] NextAuth secret generated and set

### AWS Infrastructure Files
- [x] DynamoDB setup script (`scripts/setup-dynamodb.js`)
- [x] Lambda deployment script (`scripts/deploy-lambdas.sh`)
- [x] Lambda function: `storeFeedback` (`lambda/storeFeedback/index.js`)
- [x] Lambda function: `retrieveFeedback` (`lambda/retrieveFeedback/index.js`)
- [x] Lambda package.json files created

### Configuration Files
- [x] AWS SDK configuration (`lib/aws-config.ts`)
- [x] TypeScript types defined (`types/feedback.ts`)
- [x] Package.json scripts added for setup

### Documentation
- [x] README.md with project overview
- [x] QUICKSTART.md with setup instructions
- [x] AWS_SETUP.md with detailed AWS guide
- [x] SETUP_CHECKLIST.md (this file)

### AWS Resources (User Action Required)
- [ ] DynamoDB table created (`AnonymousFeedback`)
- [ ] Lambda function deployed (`storeFeedback`)
- [ ] Lambda function deployed (`retrieveFeedback`)
- [ ] IAM role created for Lambda execution
- [ ] IAM permissions configured for DynamoDB access

## Next Steps

After completing Task 1, you need to:

1. **Configure Environment Variables**
   ```bash
   # Edit .env.local with your actual values
   nano .env.local
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up AWS Infrastructure**
   ```bash
   # Create DynamoDB table
   npm run setup:dynamodb
   
   # Deploy Lambda functions
   npm run setup:lambdas
   ```

4. **Verify Setup**
   ```bash
   # Test DynamoDB table
   aws dynamodb describe-table --table-name AnonymousFeedback
   
   # Test Lambda functions
   aws lambda get-function --function-name storeFeedback
   aws lambda get-function --function-name retrieveFeedback
   ```

5. **Start Development Server**
   ```bash
   npm run dev
   ```

## Verification Commands

### Check Node.js and npm
```bash
node --version  # Should be 18+
npm --version
```

### Check AWS CLI
```bash
aws --version
aws sts get-caller-identity  # Verify AWS credentials
```

### Check Project Structure
```bash
# Verify all key files exist
ls -la app/
ls -la lambda/storeFeedback/
ls -la lambda/retrieveFeedback/
ls -la lib/
ls -la scripts/
ls -la types/
```

### Check Environment Variables
```bash
# Verify .env.local exists and has required variables
cat .env.local | grep -E "AWS_|ADMIN_|NEXTAUTH_"
```

### Test AWS Resources
```bash
# Test DynamoDB
aws dynamodb describe-table --table-name AnonymousFeedback --region us-east-1

# Test Lambda functions
aws lambda invoke \
  --function-name storeFeedback \
  --payload '{"feedbackText":"Test","timestamp":1234567890}' \
  response.json

cat response.json
```

## Troubleshooting

### Dependencies not installed
```bash
rm -rf node_modules package-lock.json
npm install
```

### AWS credentials not working
```bash
# Test credentials
aws sts get-caller-identity

# If fails, reconfigure
aws configure
```

### DynamoDB table creation fails
- Check IAM permissions for `dynamodb:CreateTable`
- Verify AWS region is correct
- Check if table already exists

### Lambda deployment fails
- Ensure AWS CLI is installed
- Check IAM permissions for Lambda operations
- Verify Lambda execution role exists
- Check scripts have execute permissions: `chmod +x scripts/deploy-lambdas.sh`

## Task 1 Completion Criteria

Task 1 is complete when:

- ✅ All project files are created
- ✅ All dependencies are listed in package.json
- ✅ Environment variables are documented
- ✅ Lambda functions are implemented
- ✅ Setup scripts are created
- ✅ Documentation is complete
- ⏳ User has configured their environment (`.env.local`)
- ⏳ User has created AWS resources (DynamoDB, Lambda)

**Note**: The last two items require user action with their AWS account.

## Ready for Task 2?

Before starting Task 2 (Build backend API routes), ensure:

1. ✅ Task 1 checklist is complete
2. ✅ Dependencies installed (`npm install`)
3. ✅ Environment configured (`.env.local`)
4. ✅ DynamoDB table created
5. ✅ Lambda functions deployed
6. ✅ Development server starts without errors (`npm run dev`)

If all items are checked, you're ready to proceed to Task 2!
