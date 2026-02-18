import { NextRequest, NextResponse } from 'next/server';
import { InvokeCommand } from '@aws-sdk/client-lambda';
import { lambdaClient, AWS_CONFIG } from '@/lib/aws-config';
import { GetFeedbackResponse } from '@/types/feedback';

export async function GET(request: NextRequest) {
  try {
    // Invoke Lambda function to retrieve feedback
    const command = new InvokeCommand({
      FunctionName: AWS_CONFIG.lambdaRetrieveFeedback,
      Payload: JSON.stringify({}),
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
          error: errorBody.error || 'Failed to retrieve feedback',
          feedback: [],
        } as GetFeedbackResponse,
        { status: lambdaResponse.statusCode }
      );
    }

    const successBody = JSON.parse(lambdaResponse.body);
    
    return NextResponse.json({
      success: true,
      feedback: successBody.items || [],
    } as GetFeedbackResponse);

  } catch (error) {
    console.error('Error in list feedback API:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error',
        feedback: [],
      } as GetFeedbackResponse,
      { status: 500 }
    );
  }
}