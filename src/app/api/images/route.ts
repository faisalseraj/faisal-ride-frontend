import { NextRequest, NextResponse } from 'next/server';

import { join } from 'path';
import { readFile } from 'fs/promises';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const imageName = searchParams.get('name');
    
    if (!imageName) {
      return NextResponse.json({ error: 'Image name is required' }, { status: 400 });
    }

    // Define the allowed images to prevent path traversal attacks
    const allowedImages = [
      '1.1.svg',
      '2.1.svg', 
      '3.1.svg',
      '4.1.svg',
      '5.1.svg',
      '6.1.svg',
      'tow-dashboard-dark.svg',
      'psp-dashboard-2.svg'
    ];

    if (!allowedImages.includes(imageName)) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    // Construct the file path
    const imagePath = join(process.cwd(), 'public', 'images', 'dashboard', imageName);
    
    // Read the file
    const imageBuffer = await readFile(imagePath);
    
    // Return the image with appropriate headers
    return new NextResponse(imageBuffer as any, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=31536000, immutable', // Cache for 1 year
      },
    });
  } catch (error) {
    console.error('Error serving image:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
