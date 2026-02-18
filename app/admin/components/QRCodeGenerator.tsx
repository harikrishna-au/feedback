'use client';

import { useState, useEffect, useCallback } from 'react';
import QRCode from 'qrcode';

interface QRCodeGeneratorProps {
  feedbackUrl: string;
  size?: number;
}

interface QRCodeGeneratorState {
  qrCodeDataUrl: string | null;
  isGenerating: boolean;
  error?: string;
}

export default function QRCodeGenerator({ feedbackUrl, size = 256 }: QRCodeGeneratorProps) {
  const [state, setState] = useState<QRCodeGeneratorState>({
    qrCodeDataUrl: null,
    isGenerating: false,
  });

  const generateQRCode = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isGenerating: true, error: undefined }));

      const dataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: size,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      setState(prev => ({
        ...prev,
        qrCodeDataUrl: dataUrl,
        isGenerating: false,
      }));
    } catch (error) {
      setState(prev => ({
        ...prev,
        isGenerating: false,
        error: 'Failed to generate QR code',
      }));
    }
  }, [feedbackUrl, size]);

  useEffect(() => {
    generateQRCode();
  }, [generateQRCode]);

  const downloadQRCode = () => {
    if (!state.qrCodeDataUrl) return;

    const link = document.createElement('a');
    link.href = state.qrCodeDataUrl;
    link.download = 'feedback-qr-code.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="mb-4">
        <h3 className="text-lg font-medium text-gray-900">QR Code Generator</h3>
        <p className="mt-1 text-sm text-gray-500">
          Generate a QR code that links to the feedback form for easy mobile access.
        </p>
      </div>

      <div className="space-y-4">
        {/* URL Display */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Feedback Form URL
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={feedbackUrl}
              readOnly
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-sm text-gray-600"
            />
            <button
              onClick={() => navigator.clipboard.writeText(feedbackUrl)}
              className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              title="Copy URL"
            >
              <svg 
                className="h-4 w-4" 
                xmlns="http://www.w3.org/2000/svg" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" 
                />
              </svg>
            </button>
          </div>
        </div>

        {/* QR Code Display */}
        <div className="text-center">
          {state.isGenerating && (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-sm text-gray-600">Generating QR code...</p>
            </div>
          )}

          {state.error && (
            <div className="py-8">
              <div className="text-red-600 text-sm">{state.error}</div>
              <button
                onClick={generateQRCode}
                className="mt-2 inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Try Again
              </button>
            </div>
          )}

          {state.qrCodeDataUrl && !state.isGenerating && (
            <div className="space-y-4">
              <div className="inline-block p-4 bg-white border-2 border-gray-200 rounded-lg">
                <img
                  src={state.qrCodeDataUrl}
                  alt="QR Code for Feedback Form"
                  className="block"
                  style={{ width: size, height: size }}
                />
              </div>
              
              <div className="flex justify-center space-x-3">
                <button
                  onClick={downloadQRCode}
                  className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" 
                    />
                  </svg>
                  Download PNG
                </button>
                
                <button
                  onClick={generateQRCode}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                    />
                  </svg>
                  Regenerate
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg 
                className="h-5 w-5 text-blue-400" 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                <path 
                  fillRule="evenodd" 
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" 
                  clipRule="evenodd" 
                />
              </svg>
            </div>
            <div className="ml-3">
              <h4 className="text-sm font-medium text-blue-800">How to use</h4>
              <div className="mt-1 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Download the QR code image and print it or display it digitally</li>
                  <li>Users can scan the QR code with their mobile device camera</li>
                  <li>The QR code will open the feedback form in their web browser</li>
                  <li>Test the QR code by scanning it with your own device</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}