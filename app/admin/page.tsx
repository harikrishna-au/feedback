'use client';

import { useState, useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FeedbackRecord, GetFeedbackResponse } from '@/types/feedback';
import QRCodeGenerator from './components/QRCodeGenerator';

interface AdminPanelState {
  feedbackRecords: FeedbackRecord[];
  isLoading: boolean;
  error?: string;
}

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [state, setState] = useState<AdminPanelState>({
    feedbackRecords: [],
    isLoading: true,
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === 'loading') return; // Still loading
    if (!session) {
      router.push('/admin/login');
      return;
    }
  }, [session, status, router]);

  // Fetch feedback data
  useEffect(() => {
    if (!session) return;

    const fetchFeedback = async () => {
      try {
        setState(prev => ({ ...prev, isLoading: true, error: undefined }));

        const response = await fetch('/api/feedback/list');
        const result: GetFeedbackResponse = await response.json();

        if (result.success) {
          setState(prev => ({
            ...prev,
            feedbackRecords: result.feedback || [],
            isLoading: false,
          }));
        } else {
          setState(prev => ({
            ...prev,
            isLoading: false,
            error: result.error || 'Failed to load feedback',
          }));
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: 'Network error. Please try again.',
        }));
      }
    };

    fetchFeedback();
  }, [session]);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/admin/login' });
  };

  const handleRefresh = () => {
    if (!session) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: undefined }));
    
    // Re-trigger the useEffect by updating a dependency
    window.location.reload();
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // Show loading while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render anything if not authenticated (will redirect)
  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Feedback Admin Panel
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Welcome, {session.user?.name}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleRefresh}
                disabled={state.isLoading}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg 
                  className={`-ml-1 mr-2 h-5 w-5 ${state.isLoading ? 'animate-spin' : ''}`} 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                  />
                </svg>
                Refresh
              </button>
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                <svg 
                  className="-ml-1 mr-2 h-5 w-5" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                  />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          {/* Error Message */}
          {state.error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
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
                    Error Loading Feedback
                  </h3>
                  <p className="mt-1 text-sm text-red-700">{state.error}</p>
                </div>
              </div>
            </div>
          )}

          {/* QR Code Generator Section */}
          <div className="mb-8">
            <QRCodeGenerator 
              feedbackUrl={`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/feedback`}
              size={256}
            />
          </div>

          {/* Loading State */}
          {state.isLoading && !state.error && (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading feedback...</p>
            </div>
          )}

          {/* Feedback List */}
          {!state.isLoading && !state.error && (
            <div>
              <div className="mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  All Feedback ({state.feedbackRecords.length})
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Feedback submissions are displayed in reverse chronological order (newest first).
                </p>
              </div>

              {state.feedbackRecords.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg shadow">
                  <svg 
                    className="mx-auto h-12 w-12 text-gray-400" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
                    />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No feedback yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    When users submit feedback, it will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {state.feedbackRecords.map((feedback) => (
                    <div 
                      key={feedback.feedbackId} 
                      className="bg-white shadow rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-gray-900 whitespace-pre-wrap">
                            {feedback.feedbackText}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center text-sm text-gray-500">
                          <svg 
                            className="flex-shrink-0 mr-1.5 h-5 w-5 text-gray-400" 
                            xmlns="http://www.w3.org/2000/svg" 
                            fill="none" 
                            viewBox="0 0 24 24" 
                            stroke="currentColor"
                          >
                            <path 
                              strokeLinecap="round" 
                              strokeLinejoin="round" 
                              strokeWidth={2} 
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
                            />
                          </svg>
                          Submitted on {formatTimestamp(feedback.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}