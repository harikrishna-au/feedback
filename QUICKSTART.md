# Quick Start Guide

Get the Anonymous Feedback Collector up and running in minutes.

## Prerequisites

- Node.js 18+ installed
- AWS account with credentials
- AWS CLI installed (for automated setup)

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your AWS credentials and admin password:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password
NEXTAUTH_SECRET=generate_with_openssl_rand_base64_32
```

Generate a secure NextAuth secret:

```bash
openssl rand -base64 32
```

### 3. Set Up AWS Infrastructure

#### Option A: Automated Setup (Recommended)

```bash
# Create DynamoDB table
npm run setup:dynamodb

# Deploy Lambda functions
npm run setup:lambdas

# Or run both at once
npm run setup:all
```

#### Option B: Manual Setup

Follow the detailed instructions in [AWS_SETUP.md](./AWS_SETUP.md).

### 4. Start the Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Testing the Application

### 1. Test the Feedback Form

1. Open `http://localhost:3000/feedback`
2. Enter some feedback text
3. Click "Submit Feedback"
4. You should see a success message

### 2. Test the Admin Panel

1. Open `http://localhost:3000/admin`
2. Log in with your admin credentials (from `.env.local`)
3. You should see the feedback you submitted
4. Generate a QR code for the feedback form

### 3. Test the QR Code

1. In the admin panel, click "Download QR Code"
2. Scan the QR code with your mobile device
3. It should open the feedback form

## Project Structure

```
anonymous-feedback-collector/
├── app/                      # Next.js app directory
│   ├── api/                  # API routes (to be created in task 2)
│   ├── admin/                # Admin panel (to be created in task 4)
│   └── feedback/             # Public feedback form (to be created in task 3)
├── lambda/                   # AWS Lambda functions
│   ├── storeFeedback/        # Store feedback in DynamoDB
│   └── retrieveFeedback/     # Retrieve feedback from DynamoDB
├── lib/                      # Utility libraries
│   └── aws-config.ts         # AWS SDK configuration
├── scripts/                  # Setup and deployment scripts
│   ├── setup-dynamodb.js     # Create DynamoDB table
│   └── deploy-lambdas.sh     # Deploy Lambda functions
├── types/                    # TypeScript type definitions
│   └── feedback.ts           # Shared types
├── .env.local                # Environment variables (not in git)
├── .env.example              # Environment variables template
└── AWS_SETUP.md              # Detailed AWS setup guide
```

## Next Steps

After completing the setup:

1. **Task 2**: Build backend API routes and Lambda functions
2. **Task 3**: Build public feedback form
3. **Task 4**: Implement admin authentication and panel
4. **Task 5**: Add QR code generation to admin panel

## Troubleshooting

### "Cannot find module" errors

Run `npm install` to ensure all dependencies are installed.

### AWS credential errors

- Verify your AWS credentials in `.env.local`
- Check that your IAM user has the required permissions
- Test with: `aws sts get-caller-identity`

### DynamoDB table creation fails

- Check IAM permissions for DynamoDB
- Verify the table doesn't already exist
- Check AWS region is correct

### Lambda deployment fails

- Ensure AWS CLI is installed: `aws --version`
- Check IAM permissions for Lambda operations
- Verify the Lambda execution role exists

### Application won't start

- Check that all environment variables are set in `.env.local`
- Verify Node.js version: `node --version` (should be 18+)
- Check for port conflicts (default: 3000)

## Getting Help

- Check [AWS_SETUP.md](./AWS_SETUP.md) for detailed AWS setup instructions
- Review the [requirements.md](.kiro/specs/anonymous-feedback-collector/requirements.md) for feature details
- Review the [design.md](.kiro/specs/anonymous-feedback-collector/design.md) for architecture details

## Production Deployment

For production deployment:

1. Deploy Next.js app to Vercel, Netlify, or AWS Amplify
2. Use AWS Secrets Manager for credentials
3. Set up proper IAM roles and policies
4. Enable CloudWatch monitoring
5. Configure custom domain and SSL
6. Set up backup and recovery for DynamoDB

See [AWS_SETUP.md](./AWS_SETUP.md) for production best practices.
