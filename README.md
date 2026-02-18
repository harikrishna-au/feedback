# Anonymous Feedback Collector

A serverless web application built with Next.js and AWS that enables organizations to collect anonymous feedback through QR code-accessible forms.

## Features

- 📝 **Anonymous Feedback Submission**: Simple form for users to submit feedback without revealing identity
- 📱 **QR Code Access**: Generate QR codes that link directly to the feedback form
- 🔐 **Secure Admin Panel**: Password-protected interface for viewing collected feedback
- ☁️ **Serverless Architecture**: Built on AWS Lambda and DynamoDB for scalability
- ⚡ **Modern Stack**: Next.js 14+ with TypeScript and Tailwind CSS

## Quick Start

See [QUICKSTART.md](./QUICKSTART.md) for step-by-step setup instructions.

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local with your AWS credentials

# 3. Set up AWS infrastructure
npm run setup:all

# 4. Start development server
npm run dev
```

## Architecture

```
┌─────────────┐
│   User      │
│  (Mobile)   │
└──────┬──────┘
       │ Scans QR Code
       ▼
┌─────────────────────┐
│  Feedback Form      │
│  (Next.js Page)     │
└──────┬──────────────┘
       │ Submit
       ▼
┌─────────────────────┐
│  API Routes         │
│  (Next.js)          │
└──────┬──────────────┘
       │ Invoke
       ▼
┌─────────────────────┐
│  Lambda Functions   │
│  - storeFeedback    │
│  - retrieveFeedback │
└──────┬──────────────┘
       │ Read/Write
       ▼
┌─────────────────────┐
│  DynamoDB Table     │
│  AnonymousFeedback  │
└─────────────────────┘
```

## Technology Stack

### Frontend
- **Next.js 14+**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **NextAuth.js**: Authentication for admin panel
- **qrcode**: QR code generation

### Backend
- **AWS Lambda**: Serverless compute
- **DynamoDB**: NoSQL database
- **AWS SDK v3**: AWS service integration

## Project Structure

```
anonymous-feedback-collector/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   ├── auth/                 # NextAuth.js authentication
│   │   └── feedback/             # Feedback API endpoints
│   ├── admin/                    # Admin panel pages
│   ├── feedback/                 # Public feedback form
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
├── lambda/                       # AWS Lambda functions
│   ├── storeFeedback/            # Store feedback function
│   │   ├── index.js              # Lambda handler
│   │   └── package.json          # Lambda dependencies
│   └── retrieveFeedback/         # Retrieve feedback function
│       ├── index.js              # Lambda handler
│       └── package.json          # Lambda dependencies
├── lib/                          # Utility libraries
│   └── aws-config.ts             # AWS SDK configuration
├── scripts/                      # Setup and deployment scripts
│   ├── setup-dynamodb.js         # Create DynamoDB table
│   └── deploy-lambdas.sh         # Deploy Lambda functions
├── types/                        # TypeScript type definitions
│   └── feedback.ts               # Shared types
├── .env.example                  # Environment variables template
├── .env.local                    # Environment variables (gitignored)
├── AWS_SETUP.md                  # Detailed AWS setup guide
├── QUICKSTART.md                 # Quick start guide
└── README.md                     # This file
```

## Environment Variables

Required environment variables (see `.env.example`):

```env
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
DYNAMODB_TABLE_NAME=AnonymousFeedback

# Lambda Functions
LAMBDA_STORE_FEEDBACK=storeFeedback
LAMBDA_RETRIEVE_FEEDBACK=retrieveFeedback

# Admin Authentication
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_secure_password

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint

# AWS Setup
npm run setup:dynamodb   # Create DynamoDB table
npm run setup:lambdas    # Deploy Lambda functions
npm run setup:all        # Run all setup scripts
```

## AWS Infrastructure

### DynamoDB Table

- **Table Name**: `AnonymousFeedback`
- **Partition Key**: `feedbackId` (String)
- **Billing Mode**: Pay-per-request (on-demand)

### Lambda Functions

#### storeFeedback
- **Runtime**: Node.js 20.x
- **Purpose**: Store feedback submissions in DynamoDB
- **Timeout**: 30 seconds
- **Memory**: 256 MB

#### retrieveFeedback
- **Runtime**: Node.js 20.x
- **Purpose**: Retrieve all feedback from DynamoDB
- **Timeout**: 30 seconds
- **Memory**: 256 MB

## Usage

### For End Users

1. Scan the QR code with your mobile device
2. Enter your feedback in the form
3. Click "Submit Feedback"
4. Receive confirmation

### For Administrators

1. Navigate to `/admin`
2. Log in with admin credentials
3. View all submitted feedback
4. Generate QR codes for distribution
5. Download QR codes as PNG images

## Security

- Admin panel protected by NextAuth.js authentication
- AWS credentials stored in environment variables
- No personally identifiable information collected
- HTTPS recommended for production
- IAM roles with least privilege access

## Development

### Prerequisites

- Node.js 18 or higher
- AWS account with appropriate permissions
- AWS CLI installed and configured

### Local Development

1. Clone the repository
2. Install dependencies: `npm install`
3. Configure environment: `cp .env.example .env.local`
4. Set up AWS infrastructure: `npm run setup:all`
5. Start development server: `npm run dev`
6. Open `http://localhost:3000`

### Testing

The application includes both unit tests and property-based tests:

```bash
# Run all tests (to be implemented in later tasks)
npm test

# Run tests in watch mode
npm test -- --watch
```

## Deployment

### Frontend (Vercel)

1. Push code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

### Backend (AWS)

Lambda functions and DynamoDB are deployed using the setup scripts:

```bash
npm run setup:all
```

For production, consider:
- Using AWS SAM or Serverless Framework
- Setting up CI/CD pipelines
- Implementing infrastructure as code (CloudFormation/Terraform)

## Cost Estimation

AWS Free Tier eligible:

- **DynamoDB**: 25 GB storage, 25 read/write capacity units
- **Lambda**: 1M requests/month, 400,000 GB-seconds compute
- **CloudWatch**: 5 GB logs

Expected monthly cost for low-traffic usage: **$0-5**

## Troubleshooting

See [AWS_SETUP.md](./AWS_SETUP.md) for detailed troubleshooting steps.

Common issues:

- **AWS credential errors**: Verify credentials in `.env.local`
- **DynamoDB access denied**: Check IAM permissions
- **Lambda invocation fails**: Verify function names and region
- **Build errors**: Run `npm install` to ensure dependencies are installed

## Contributing

This is an MVP implementation. Future enhancements could include:

- Email notifications for new feedback
- Feedback categories and tags
- Export feedback to CSV
- Analytics dashboard
- Multi-language support
- Rate limiting and spam protection
- OAuth authentication options

## License

MIT License - See LICENSE file for details

## Support

For issues and questions:

1. Check [QUICKSTART.md](./QUICKSTART.md)
2. Review [AWS_SETUP.md](./AWS_SETUP.md)
3. Check the spec documents in `.kiro/specs/anonymous-feedback-collector/`

## Acknowledgments

Built with:
- [Next.js](https://nextjs.org/)
- [AWS SDK for JavaScript](https://aws.amazon.com/sdk-for-javascript/)
- [NextAuth.js](https://next-auth.js.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [qrcode](https://github.com/soldair/node-qrcode)
