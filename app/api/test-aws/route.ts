import { NextResponse } from 'next/server';
import { lambdaClient, AWS_CONFIG } from '@/lib/aws-config';
import { ListFunctionsCommand } from '@aws-sdk/client-lambda';

export async function GET() {
  try {
    console.log('Testing AWS connection...');
    console.log('AWS_CONFIG:', AWS_CONFIG);
    console.log('Environment variables:', {
      AWS_REGION: process.env.AWS_REGION,
      AWS_ACCESS_KEY_ID: process.env.AWS_ACCESS_KEY_ID ? 'SET' : 'NOT SET',
      AWS_SECRET_ACCESS_KEY: process.env.AWS_SECRET_ACCESS_KEY ? 'SET' : 'NOT SET',
      LAMBDA_STORE_FEEDBACK: process.env.LAMBDA_STORE_FEEDBACK,
    });

    // Test Lambda client
    const command = new ListFunctionsCommand({});
    const response = await lambdaClient.send(command);
    
    const functions = response.Functions?.map(f => f.FunctionName) || [];
    
    return NextResponse.json({
      success: true,
      message: 'AWS connection successful',
      functions,
      config: AWS_CONFIG,
    });
  } catch (error) {
    console.error('AWS connection error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}