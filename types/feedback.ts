/**
 * Shared TypeScript types for the Anonymous Feedback Collector
 */

// Feedback Record - represents a single feedback submission
export interface FeedbackRecord {
  feedbackId: string;        // UUID, primary key
  feedbackText: string;      // The actual feedback content
  timestamp: number;         // Unix timestamp (milliseconds)
  createdAt: string;         // ISO 8601 date string for display
}

// API Request/Response types

export interface SubmitFeedbackRequest {
  feedbackText: string;
}

export interface SubmitFeedbackResponse {
  success: boolean;
  feedbackId?: string;
  error?: string;
}

export interface GetFeedbackResponse {
  success: boolean;
  feedback?: FeedbackRecord[];
  items?: FeedbackRecord[];  // Alternative field name used by Lambda
  error?: string;
}

// Lambda function input/output types

export interface StoreFeedbackInput {
  feedbackText: string;
  timestamp: number;
}

export interface StoreFeedbackOutput {
  success: boolean;
  feedbackId: string;
  error?: string;
}

export interface RetrieveFeedbackOutput {
  success: boolean;
  items: FeedbackRecord[];
  error?: string;
}

// Component prop types

export interface FeedbackFormProps {
  onSubmitSuccess?: () => void;
}

export interface QRCodeGeneratorProps {
  feedbackUrl: string;
  size?: number;
}

// Error response format
export interface ErrorResponse {
  success: false;
  error: string;
  errorCode?: string;
  details?: unknown;
}
