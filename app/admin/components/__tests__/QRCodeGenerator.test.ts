/**
 * Basic test for QR Code Generator functionality
 * This test verifies that QR codes can be generated from URLs
 */

import QRCode from 'qrcode';

describe('QR Code Generation', () => {
  test('should generate QR code from feedback URL', async () => {
    const feedbackUrl = 'http://localhost:3000/feedback';
    
    try {
      const dataUrl = await QRCode.toDataURL(feedbackUrl, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });

      // Verify that a data URL was generated
      expect(dataUrl).toBeDefined();
      expect(dataUrl).toMatch(/^data:image\/png;base64,/);
      expect(dataUrl.length).toBeGreaterThan(100); // Should be a substantial base64 string
      
      console.log('✅ QR Code generated successfully');
      console.log(`📏 Data URL length: ${dataUrl.length} characters`);
      console.log(`🔗 Source URL: ${feedbackUrl}`);
      
    } catch (error) {
      console.error('❌ QR Code generation failed:', error);
      throw error;
    }
  });

  test('should generate different QR codes for different URLs', async () => {
    const url1 = 'http://localhost:3000/feedback';
    const url2 = 'https://example.com/feedback';
    
    const qr1 = await QRCode.toDataURL(url1);
    const qr2 = await QRCode.toDataURL(url2);
    
    expect(qr1).not.toBe(qr2);
    console.log('✅ Different URLs produce different QR codes');
  });

  test('should handle QR code size variations', async () => {
    const feedbackUrl = 'http://localhost:3000/feedback';
    const sizes = [128, 256, 512];
    
    for (const size of sizes) {
      const dataUrl = await QRCode.toDataURL(feedbackUrl, { width: size });
      expect(dataUrl).toBeDefined();
      expect(dataUrl).toMatch(/^data:image\/png;base64,/);
      console.log(`✅ QR Code generated for size ${size}x${size}`);
    }
  });
});