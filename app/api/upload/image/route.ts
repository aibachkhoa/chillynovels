import { NextRequest, NextResponse } from 'next/server';
import { backblazeService } from '@/app/lib/backblazeService';
import { requireAdmin } from '@/app/lib/serverAuth';

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

export async function POST(request: NextRequest) {
  try {
    if (!(await requireAdmin(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json({ error: 'File must be an image' }, { status: 400 });
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = (file.name.split('.').pop() || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(fileExtension)) {
      return NextResponse.json({ error: 'Unsupported image extension' }, { status: 400 });
    }
    const fileName = `cover-${timestamp}-${randomString}.${fileExtension}`;

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Backblaze B2
    const uploadResult = await uploadToBackblaze(fileName, buffer, file.type);
    
    if (!uploadResult.success) {
      return NextResponse.json({ error: uploadResult.error }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      fileName: fileName,
      url: `/api/image/${encodeURIComponent(fileName)}`
    });

  } catch (error) {
    return NextResponse.json({
      error: 'Failed to upload file'
    }, { status: 500 });
  }
}

async function uploadToBackblaze(fileName: string, buffer: Buffer, contentType: string): Promise<{ success: boolean; error?: string }> {
  try {
    const result = await backblazeService.uploadFile(fileName, buffer, contentType);
    return result;
  } catch (error) {
    return {
      success: false,
      error: 'Failed to upload to Backblaze B2'
    };
  }
}
