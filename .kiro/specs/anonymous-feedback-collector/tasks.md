# Implementation Plan: Anonymous Feedback Collector (MVP)

## Overview

This is a streamlined 5-task MVP implementation plan. The focus is on getting a working application quickly with core functionality: feedback submission, storage, admin viewing, and QR code generation.

## Tasks

- [x] 1. Initialize Next.js project with AWS backend setup
  - Create Next.js 14+ project with TypeScript and Tailwind CSS
  - Install dependencies: AWS SDK, qrcode, NextAuth.js
  - Set up environment variables for AWS credentials and admin password
  - Create DynamoDB table (AnonymousFeedback) with feedbackId as partition key
  - Create two Lambda functions: storeFeedback and retrieveFeedback
  - Configure AWS SDK in Next.js project
  - _Requirements: 6.1, 6.2, 7.1, 7.2_

- [x] 2. Build backend API routes and Lambda functions
  - Implement storeFeedback Lambda: generate UUID, save to DynamoDB with timestamp
  - Implement retrieveFeedback Lambda: scan DynamoDB, sort by timestamp descending
  - Create POST /api/feedback/submit route: validate input, call storeFeedback Lambda
  - Create GET /api/feedback/list route: call retrieveFeedback Lambda (no auth for MVP)
  - Add basic error handling for all endpoints
  - _Requirements: 1.2, 1.3, 1.4, 1.5, 4.1, 5.1, 5.2, 5.4_

- [x] 3. Build public feedback form
  - Create /app/feedback/page.tsx with textarea and submit button
  - Add client-side validation (non-empty check)
  - Implement form submission to /api/feedback/submit
  - Show loading state during submission
  - Display success message and reset form after submission
  - Display error messages if submission fails
  - Add responsive Tailwind CSS styling
  - _Requirements: 1.1, 1.2, 1.4, 1.5, 8.1, 8.2, 8.3_

- [x] 4. Implement simple admin authentication and panel
  - Set up NextAuth.js with credentials provider
  - Create /app/api/auth/[...nextauth]/route.ts with hardcoded admin credentials from env
  - Create /app/admin/login/page.tsx with username/password form
  - Add middleware.ts to protect /app/admin routes
  - Create /app/admin/page.tsx to display all feedback
  - Fetch feedback from /api/feedback/list and display in cards
  - Show feedback text and formatted timestamp for each record
  - Add logout button
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4_

- [x] 5. Add QR code generation to admin panel
  - Install and configure qrcode package
  - Create QRCodeGenerator component in admin panel
  - Generate QR code from feedback form URL (e.g., https://yourdomain.com/feedback)
  - Display QR code image in admin panel
  - Add download button to save QR code as PNG
  - Test QR code by scanning with mobile device
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

## Notes

- This MVP skips optional property-based tests for speed
- Authentication uses simple credential provider (upgrade to OAuth later if needed)
- No complex error boundaries or retry logic in MVP
- DynamoDB table can be created manually via AWS Console or using AWS CLI
- Lambda functions can be deployed manually or using AWS SAM/Serverless Framework
- Set these environment variables: AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, ADMIN_USERNAME, ADMIN_PASSWORD, NEXTAUTH_SECRET, NEXTAUTH_URL
