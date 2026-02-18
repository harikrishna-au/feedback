'use client';

import { useState } from 'react';
import { SubmitFeedbackRequest, SubmitFeedbackResponse } from '@/types/feedback';

interface FeedbackFormState {
  feedbackText: string;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  errorMessage?: string;
}

export default function FeedbackPage() {
  const [state, setState] = useState<FeedbackFormState>({
    feedbackText: '',
    isSubmitting: false,
    submitStatus: 'idle',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setState(prev => ({
      ...prev,
      feedbackText: e.target.value,
      submitStatus: 'idle', // Reset status when user starts typing
      errorMessage: undefined,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const trimmedText = state.feedbackText.trim();
    if (!trimmedText) {
      setState(prev => ({
        ...prev,
        submitStatus: 'error',
        errorMessage: 'Please enter your feedback before submitting.',
      }));
      return;
    }

    // Set loading state
    setState(prev => ({
      ...prev,
      isSubmitting: true,
      submitStatus: 'idle',
      errorMessage: undefined,
    }));

    try {
      const requestBody: SubmitFeedbackRequest = {
        feedbackText: trimmedText,
      };

      const response = await fetch('/api/feedback/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result: SubmitFeedbackResponse = await response.json();

      if (result.success) {
        // Success: show success message and reset form
        setState({
          feedbackText: '',
          isSubmitting: false,
          submitStatus: 'success',
        });
      } else {
        // Error from API
        setState(prev => ({
          ...prev,
          isSubmitting: false,
          submitStatus: 'error',
          errorMessage: result.error || 'Failed to submit feedback. Please try again.',
        }));
      }
    } catch (error) {
      // Network or other error
      setState(prev => ({
        ...prev,
        isSubmitting: false,
        submitStatus: 'error',
        errorMessage: 'Network error. Please check your connection and try again.',
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Anonymous Feedback
          </h1>
          <p className="mt-4 text-lg text-gray-600">
            Share your thoughts and feedback anonymously. Your input helps us improve.
          </p>
        </div>

        {/* Feedback Form */}
        <div className="bg-white shadow-lg rounded-lg p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Textarea */}
            <div>
              <label 
                htmlFor="feedback" 
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Your Feedback
              </label>
              <textarea
                id="feedback"
                name="feedback"
                rows={6}
                value={state.feedbackText}
                onChange={handleInputChange}
                placeholder="Please share your feedback, suggestions, or concerns..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-vertical min-h-[120px]"
                disabled={state.isSubmitting}
              />
            </div>

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={state.isSubmitting || !state.feedbackText.trim()}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors duration-200"
              >
                {state.isSubmitting ? (
                  <div className="flex items-center">
                    <svg 
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" 
                      xmlns="http://www.w3.org/2000/svg" 
                      fill="none" 
                      viewBox="0 0 24 24"
                    >
                      <circle 
                        className="opacity-25" 
                        cx="12" 
                        cy="12" 
                        r="10" 
                        stroke="currentColor" 
                        strokeWidth="4"
                      />
                      <path 
                        className="opacity-75" 
                        fill="currentColor" 
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Submitting...
                  </div>
                ) : (
                  'Submit Feedback'
                )}
              </button>
            </div>
          </form>

          {/* Status Messages */}
          {state.submitStatus === 'success' && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg 
                    className="h-5 w-5 text-green-400" 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Thank you for your feedback!
                  </h3>
                  <p className="mt-1 text-sm text-green-700">
                    Your feedback has been submitted successfully and will help us improve.
                  </p>
                </div>
              </div>
            </div>
          )}

          {state.submitStatus === 'error' && state.errorMessage && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg 
                    className="h-5 w-5 text-red-400" 
                    xmlns="http://www.w3.org/2000/svg" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Submission Failed
                  </h3>
                  <p className="mt-1 text-sm text-red-700">
                    {state.errorMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Your feedback is completely anonymous. No personal information is collected.
          </p>
        </div>
      </div>
    </div>
  );
}