import { NextRequest, NextResponse } from 'next/server';
import { InvokeCommand } from '@aws-sdk/client-lambda';
import { lambdaClient, AWS_CONFIG } from '@/lib/aws-config';
import { SubmitFeedbackRequest, SubmitFeedbackResponse } from '@/types/feedback';

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: SubmitFeedbackRequest = await request.json();
    const { feedbackText } = body;

    // Validate input
    if (!feedbackText || typeof feedbackText !== 'string' || feedbackText.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: 'Feedback text is required and must be non-empty',
        } as SubmitFeedbackResponse,
        { status: 400 }
      );
    }

    // Prepare Lambda payload
    const payload = {
      feedbackText: feedbackText.trim(),
      timestamp: Date.now(),
    };

    // Invoke Lambda function
    const command = new InvokeCommand({
      FunctionName: AWS_CONFIG.lambdaStoreFeedback,
      Payload: JSON.stringify(payload),
    });

    const response = await lambdaClient.send(command);
    
    if (!response.Payload) {
      throw new Error('No response from Lambda function');
    }

    // Parse Lambda response
    const lambdaResponse = JSON.parse(new TextDecoder().decode(response.Payload));
    
    if (lambdaResponse.statusCode !== 200) {
      const errorBody = JSON.parse(lambdaResponse.body);
      return NextResponse.json(
        {
          success: false,
          error: errorBody.error || 'Failed to store feedback',
        } as SubmitFeedbackResponse,
        { status: lambdaResponse.statusCode }
      );
    }

    const successBody = JSON.parse(lambdaResponse.body);
    
    return NextResponse.json({
      success: true,
      feedbackId: successBody.feedbackId,
    } as SubmitFeedbackResponse);

  } catch (error) {
    console.error('Error in submit feedback API:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
      } as SubmitFeedbackResponse,
      { status: 500 }
    );
  }
}