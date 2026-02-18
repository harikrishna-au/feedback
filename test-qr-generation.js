/**
 * Simple test script to verify QR code generation works
 * Run with: node test-qr-generation.js
 */

const QRCode = require('qrcode');

async function testQRGeneration() {
  console.log('🧪 Testing QR Code Generation...\n');
  
  try {
    const feedbackUrl = 'http://localhost:3000/feedback';
    console.log(`🔗 Generating QR code for: ${feedbackUrl}`);
    
    const dataUrl = await QRCode.toDataURL(feedbackUrl, {
      width: 256,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    console.log('✅ QR Code generated successfully!');
    console.log(`📏 Data URL length: ${dataUrl.length} characters`);
    console.log(`🎯 Starts with: ${dataUrl.substring(0, 50)}...`);
    
    // Test different sizes
    console.log('\n🔄 Testing different sizes...');
    const sizes = [128, 256, 512];
    
    for (const size of sizes) {
      const sizedQR = await QRCode.toDataURL(feedbackUrl, { width: size });
      console.log(`✅ Size ${size}x${size}: ${sizedQR.length} characters`);
    }
    
    // Test different URLs
    console.log('\n🔄 Testing different URLs...');
    const urls = [
      'http://localhost:3000/feedback',
      'https://yourdomain.com/feedback',
      'https://example.com/feedback'
    ];
    
    for (const url of urls) {
      const urlQR = await QRCode.toDataURL(url);
      console.log(`✅ URL "${url}": ${urlQR.length} characters`);
    }
    
    console.log('\n🎉 All QR code generation tests passed!');
    console.log('📱 You can now scan QR codes with your mobile device to test functionality.');
    
  } catch (error) {
    console.error('❌ QR Code generation failed:', error);
    process.exit(1);
  }
}

testQRGeneration();