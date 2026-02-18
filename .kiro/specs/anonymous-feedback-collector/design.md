# Design Document: Anonymous Feedback Collector

## Overview

The Anonymous Feedback Collector is a serverless web application built with Next.js and TypeScript that enables organizations to collect anonymous feedback through QR code-accessible forms. The system consists of three main components:

1. **Public Feedback Form**: A simple, anonymous form accessible via QR code
2. **Admin Panel**: An authenticated interface for viewing collected feedback
3. **AWS Backend**: Serverless infrastructure using Lambda functions and DynamoDB for data persistence

The application follows a serverless architecture pattern, leveraging AWS services for scalability and cost-effectiveness while maintaining simplicity in the frontend implementation.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    User[User with Mobile Device]
    QR[QR Code]
    Form[Feedback Form Page]
    Admin[Admin Panel]
    Auth[Authentication Layer]
    API[Next.js API Routes]
    Lambda[AWS Lambda Functions]
    DynamoDB[(DynamoDB Table)]
    
    User -->|Scans| QR
    QR -->|Opens| Form
    Form -->|Submit Feedback| API
    Admin -->|Login| Auth
    Auth -->|Access| Admin
    Admin -->|View Feedback| API
    API -->|Invoke| Lambda
    Lambda -->|Read/Write| DynamoDB
```

### Technology Stack

- **Frontend**: Next.js 14+ with TypeScript, React 18+
- **Styling**: Tailwind CSS for responsive design
- **QR Code Generation**: `qrcode` npm package
- **Backend**: AWS Lambda (Node.js runtime)
- **Database**: AWS DynamoDB
- **Authentication**: NextAuth.js with credential provider
- **Deployment**: Vercel (frontend) + AWS (backend)

### Deployment Architecture

The application uses a hybrid deployment model:
- Next.js application deployed on Vercel (or similar platform)
- AWS Lambda functions for backend API logic
- DynamoDB for data persistence
- API Gateway (optional) or direct Lambda function URLs for backend endpoints

## Components and Interfaces

### 1. Feedback Form Component

**Purpose**: Provides the public-facing interface for anonymous feedback submission.

**Location**: `/app/feedback/page.tsx`

**Interface**:
```typescript
interface FeedbackFormProps {
  onSubmitSuccess?: () => void;
}

interface FeedbackFormState {
  feedbackText: string;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  errorMessage?: string;
}
```

**Behavior**:
- Renders a textarea for feedback input
- Validates input (non-empty, reasonable length)
- Submits feedback to API route
- Displays success/error messages
- Resets form after successful submission

### 2. QR Code Generator Component

**Purpose**: Generates and displays QR codes linking to the feedback form.

**Location**: `/app/admin/components/QRCodeGenerator.tsx`

**Interface**:
```typescript
interface QRCodeGeneratorProps {
  feedbackUrl: string;
  size?: number;
}

interface QRCodeGeneratorState {
  qrCodeDataUrl: string | null;
  isGenerating: boolean;
}
```

**Behavior**:
- Generates QR code from feedback form URL
- Displays QR code as image
- Provides download functionality
- Supports customizable size

### 3. Admin Panel Component

**Purpose**: Displays collected feedback to authenticated administrators.

**Location**: `/app/admin/page.tsx`

**Interface**:
```typescript
interface AdminPanelProps {
  session: Session;
}

interface FeedbackListState {
  feedbackRecords: FeedbackRecord[];
  isLoading: boolean;
  error?: string;
}
```

**Behavior**:
- Fetches all feedback records from API
- Displays feedback in reverse chronological order
- Shows loading states
- Handles errors gracefully
- Includes QR code generator section

### 4. Authentication Layer

**Purpose**: Protects admin routes and manages authentication state.

**Implementation**: NextAuth.js with credential provider

**Configuration**: `/app/api/auth/[...nextauth]/route.ts`

**Interface**:
```typescript
interface Credentials {
  username: string;
  password: string;
}

interface AuthSession {
  user: {
    name: string;
    email?: string;
  };
  expires: string;
}
```

**Behavior**:
- Validates admin credentials
- Creates and manages sessions
- Protects admin routes via middleware
- Provides sign-in/sign-out functionality

### 5. API Routes

#### Submit Feedback API

**Endpoint**: `POST /api/feedback/submit`

**Request**:
```typescript
interface SubmitFeedbackRequest {
  feedbackText: string;
}
```

**Response**:
```typescript
interface SubmitFeedbackResponse {
  success: boolean;
  feedbackId?: string;
  error?: string;
}
```

**Behavior**:
- Validates feedback text
- Invokes Lambda function to store feedback
- Returns success/error response

#### Get Feedback API

**Endpoint**: `GET /api/feedback/list`

**Authentication**: Required (admin only)

**Response**:
```typescript
interface GetFeedbackResponse {
  success: boolean;
  feedback: FeedbackRecord[];
  error?: string;
}
```

**Behavior**:
- Verifies authentication
- Invokes Lambda function to retrieve feedback
- Returns all feedback records

### 6. AWS Lambda Functions

#### Store Feedback Function

**Purpose**: Persists feedback records to DynamoDB

**Handler**: `storeFeedback`

**Input**:
```typescript
interface StoreFeedbackInput {
  feedbackText: string;
  timestamp: number;
}
```

**Output**:
```typescript
interface StoreFeedbackOutput {
  success: boolean;
  feedbackId: string;
  error?: string;
}
```

**Behavior**:
- Generates unique feedback ID (UUID)
- Creates DynamoDB item with feedback data
- Returns success status and feedback ID

#### Retrieve Feedback Function

**Purpose**: Fetches all feedback records from DynamoDB

**Handler**: `retrieveFeedback`

**Output**:
```typescript
interface RetrieveFeedbackOutput {
  success: boolean;
  items: FeedbackRecord[];
  error?: string;
}
```

**Behavior**:
- Scans DynamoDB table for all feedback records
- Sorts by timestamp (descending)
- Returns array of feedback records

## Data Models

### FeedbackRecord

**Purpose**: Represents a single feedback submission

**Schema**:
```typescript
interface FeedbackRecord {
  feedbackId: string;        // UUID, primary key
  feedbackText: string;      // The actual feedback content
  timestamp: number;         // Unix timestamp (milliseconds)
  createdAt: string;         // ISO 8601 date string for display
}
```

**DynamoDB Table Schema**:
- **Table Name**: `AnonymousFeedback`
- **Partition Key**: `feedbackId` (String)
- **Attributes**:
  - `feedbackText` (String)
  - `timestamp` (Number)
  - `createdAt` (String)

**Indexes**: None required (small dataset, scan operations acceptable)

### Admin Credentials

**Purpose**: Stores admin authentication information

**Implementation**: Environment variables (for MVP) or AWS Secrets Manager (production)

**Schema**:
```typescript
interface AdminCredentials {
  username: string;
  passwordHash: string;  // bcrypt hashed password
}
```

**Storage**: 
- Development: `.env.local` file
- Production: Environment variables in deployment platform

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property 1: Feedback Submission and Storage

*For any* valid feedback text, when submitted through the feedback form, the system should store a Feedback_Record in the Storage_Service and that record should contain only the feedback text and timestamp with no identifying information.

**Validates: Requirements 1.2, 1.3**

### Property 2: Successful Submission Confirmation

*For any* successful feedback submission, the Application should display a success message to the user.

**Validates: Requirements 1.4**

### Property 3: Empty Feedback Rejection

*For any* string composed entirely of whitespace or empty content, the Application should reject the submission and display a validation message.

**Validates: Requirements 1.5**

### Property 4: QR Code Round-Trip

*For any* valid feedback form URL, generating a QR code and then decoding it should yield the original URL.

**Validates: Requirements 2.1, 2.3, 2.4**

### Property 5: QR Code Download Format

*For any* generated QR code, the output should be in a downloadable format (data URL or blob).

**Validates: Requirements 2.2**

### Property 6: Invalid Credentials Rejection

*For any* invalid credential combination (wrong username, wrong password, or both), the authentication system should deny access and return an error.

**Validates: Requirements 3.3**

### Property 7: Feedback Retrieval Completeness

*For any* set of stored feedback records, when the Admin_Panel requests feedback data, all stored records should be retrieved and displayed.

**Validates: Requirements 4.1, 5.4**

### Property 8: Feedback Display Content

*For any* feedback record displayed in the Admin_Panel, the rendered output should contain both the feedback text and the submission timestamp.

**Validates: Requirements 4.2**

### Property 9: Feedback Display After Submission

*For any* newly submitted feedback, refreshing the Admin_Panel should include the new feedback in the displayed list.

**Validates: Requirements 4.3**

### Property 10: Feedback Chronological Ordering

*For any* set of feedback records with different timestamps, the Admin_Panel should display them in reverse chronological order (newest first).

**Validates: Requirements 4.4**

### Property 11: Storage Success Confirmation

*For any* feedback record successfully stored, the Storage_Service should return a success confirmation.

**Validates: Requirements 5.2**

### Property 12: Storage Failure Error Handling

*For any* storage operation that fails, the Backend_Function should return an error response to the Application.

**Validates: Requirements 5.3**

### Property 13: Responsive Form Functionality

*For any* viewport size (mobile or desktop), the Feedback_Form should render and accept input correctly.

**Validates: Requirements 8.2**

### Property 14: Submission Status Feedback

*For any* feedback submission (success or failure), the Application should display visual feedback indicating the submission status.

**Validates: Requirements 8.3**

## Error Handling

### Client-Side Error Handling

**Form Validation Errors**:
- Empty or whitespace-only feedback: Display inline validation message
- Network errors during submission: Display user-friendly error message with retry option
- Timeout errors: Display timeout message and suggest trying again

**Admin Panel Errors**:
- Authentication failures: Display error message on login form
- Failed to load feedback: Display error message with retry button
- Session expiration: Redirect to login page with appropriate message

### Server-Side Error Handling

**API Route Error Handling**:
- Invalid request body: Return 400 Bad Request with error details
- Authentication failures: Return 401 Unauthorized
- Lambda invocation failures: Return 500 Internal Server Error with generic message
- DynamoDB errors: Log detailed error, return generic error to client

**Lambda Function Error Handling**:
- DynamoDB connection errors: Retry with exponential backoff (3 attempts)
- Validation errors: Return structured error response
- Unexpected errors: Log to CloudWatch, return generic error response

### Error Response Format

All API errors follow a consistent format:

```typescript
interface ErrorResponse {
  success: false;
  error: string;           // User-friendly error message
  errorCode?: string;      // Machine-readable error code
  details?: unknown;       // Additional error details (dev mode only)
}
```

## Testing Strategy

### Dual Testing Approach

The application will use both unit tests and property-based tests to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, and error conditions
- **Property tests**: Verify universal properties across all inputs using randomized testing

### Unit Testing

Unit tests focus on:
- Specific examples demonstrating correct behavior (e.g., submitting a specific feedback message)
- Integration points between components (e.g., API route to Lambda function)
- Edge cases (e.g., extremely long feedback text, special characters)
- Error conditions (e.g., network failures, invalid responses)

**Testing Framework**: Jest with React Testing Library for component tests

**Coverage Areas**:
- Component rendering and user interactions
- API route handlers
- Lambda function logic
- Authentication flows
- QR code generation with specific URLs

### Property-Based Testing

Property tests verify universal properties using randomized inputs:

**Testing Framework**: `fast-check` for TypeScript/JavaScript property-based testing

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with format: **Feature: anonymous-feedback-collector, Property {number}: {property_text}**

**Coverage Areas**:
- Feedback submission with random valid text
- Empty/whitespace input validation with random whitespace combinations
- QR code generation with random URLs
- Feedback ordering with random timestamp sets
- Authentication with random invalid credentials
- Storage and retrieval with random feedback sets

**Example Property Test Structure**:
```typescript
// Feature: anonymous-feedback-collector, Property 1: Feedback Submission and Storage
test('feedback submission stores record without identifying info', async () => {
  await fc.assert(
    fc.asyncProperty(
      fc.string({ minLength: 1, maxLength: 1000 }),
      async (feedbackText) => {
        const response = await submitFeedback(feedbackText);
        expect(response.success).toBe(true);
        
        const stored = await retrieveFeedback(response.feedbackId);
        expect(stored.feedbackText).toBe(feedbackText);
        expect(stored.timestamp).toBeDefined();
        expect(stored).not.toHaveProperty('ipAddress');
        expect(stored).not.toHaveProperty('userAgent');
      }
    ),
    { numRuns: 100 }
  );
});
```

### Integration Testing

Integration tests verify end-to-end flows:
- Complete feedback submission flow (form → API → Lambda → DynamoDB)
- Admin authentication and feedback retrieval flow
- QR code generation and scanning simulation

### Test Environment

- **Local Development**: Use DynamoDB Local or mock AWS services
- **CI/CD**: Use AWS SAM Local or LocalStack for AWS service simulation
- **Staging**: Test against real AWS services in isolated environment
