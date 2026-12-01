import { NextRequest, NextResponse } from 'next/server';
import { backblazeService } from '@/app/lib/backblazeService';
import { modernRedisCache } from '@/app/lib/redisClient';

/**
 * Helper function to get image filename with webp fallback
 * 
 * Logic: Metadata có thể chứa đuôi .jpg (hoặc đuôi khác), nhưng hệ thống sẽ:
 * 1. Chủ động đổi đuôi thành .webp và tìm kiếm trước
 * 2. Nếu không có .webp thì mới fallback về đuôi gốc
 * 
 * Ví dụ:
 * - "cover.jpg" -> ["cover.webp", "cover.jpg"] (thử webp trước, nếu không có thì jpg)
 * - "cover.png" -> ["cover.webp", "cover.png"] (thử webp trước, nếu không có thì png)
 * - "cover.webp" -> ["cover.webp"] (đã là webp rồi thì chỉ thử webp)
 * - "cover" -> ["cover.webp", "cover"] (không có đuôi thì thử webp, rồi gốc)
 */
function getImageFilenameWithFallback(originalFilename: string): string[] {
  // Extract base name and extension
  const lastDotIndex = originalFilename.lastIndexOf('.');
  
  if (lastDotIndex === -1) {
    // Không có extension, thử webp trước, rồi filename gốc
    return [`${originalFilename}.webp`, originalFilename];
  }
  
  const baseName = originalFilename.substring(0, lastDotIndex);
  const extension = originalFilename.substring(lastDotIndex + 1).toLowerCase();
  
  // Nếu đã là webp rồi thì chỉ trả về nó
  if (extension === 'webp') {
    return [originalFilename];
  }
  
  // Chủ động đổi đuôi thành .webp và thử trước, sau đó mới fallback về đuôi gốc
  return [`${baseName}.webp`, originalFilename];
}

/**
 * Helper function to try fetching image with fallback
 */
async function fetchImageWithFallback(
  filename: string,
  validDuration: number,
  isHeadRequest: boolean = false
): Promise<{ 
  imageBuffer?: ArrayBuffer; 
  contentType: string; 
  actualFilename: string;
  imageUrl: string;
} | null> {
  const filenamesToTry = getImageFilenameWithFallback(filename);
  
  for (const tryFilename of filenamesToTry) {
    const imageUrl = await backblazeService.getImageUrl(tryFilename, validDuration);
    
    if (!imageUrl) {
      continue;
    }
    
    try {
      if (isHeadRequest) {
        const headResponse = await fetch(imageUrl, { method: 'HEAD' });
        if (headResponse.ok) {
          return {
            contentType: headResponse.headers.get('content-type') || 'image/jpeg',
            actualFilename: tryFilename,
            imageUrl
          };
        }
      } else {
        const imageResponse = await fetch(imageUrl);
        if (imageResponse.ok) {
          const imageBuffer = await imageResponse.arrayBuffer();
          const contentType = imageResponse.headers.get('content-type') || 'image/jpeg';
          return {
            imageBuffer,
            contentType,
            actualFilename: tryFilename,
            imageUrl
          };
        }
      }
    } catch (error) {
      // Continue to next filename
      continue;
    }
  }
  
  return null;
}

async function handleImageRequest(request: NextRequest, isHeadRequest: boolean = false) {
  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  const validDuration = parseInt(searchParams.get('duration') || '3600'); // Default 1 hour

  if (!path) {
    return NextResponse.json({ 
      success: false,
      error: 'Path parameter is required' 
    }, { status: 400 });
  }

  try {
    // Decode the path in case it's URL encoded
    let decodedPath = decodeURIComponent(path);
    
    // Handle double-encoded URLs (Flutter may encode the full URL)
    if (decodedPath.startsWith('/api/mobile/image?path=')) {
      // Extract the actual path from the double-encoded URL
      const urlParams = new URLSearchParams(decodedPath.split('?')[1]);
      decodedPath = urlParams.get('path') || decodedPath;
    }
    
    // Use the full path as filename (backblazeService will normalize separators)
    const filename = decodedPath;

    // Try Redis cache first (check both webp and original)
    const filenamesToCheck = getImageFilenameWithFallback(filename);
    for (const checkFilename of filenamesToCheck) {
      const cachedImageData = await modernRedisCache.getCachedImage(checkFilename);
      if (cachedImageData) {
        if (isHeadRequest) {
          // For HEAD request, just return headers without body
          return new NextResponse(null, {
            status: 200,
            headers: {
              'Content-Type': checkFilename.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
              'Cache-Control': 'public, max-age=3600',
              'Content-Length': Buffer.from(cachedImageData, 'base64').length.toString(),
              'X-Cache': 'HIT',
              'X-Mobile-Endpoint': 'true',
            },
          });
        }
        
        // Convert base64 string back to buffer
        const imageBuffer = Buffer.from(cachedImageData, 'base64');
        return new NextResponse(imageBuffer, {
          status: 200,
          headers: {
            'Content-Type': checkFilename.endsWith('.webp') ? 'image/webp' : 'image/jpeg',
            'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
            'Content-Length': imageBuffer.length.toString(),
            'X-Cache': 'HIT', // Indicate cache hit
            'X-Mobile-Endpoint': 'true',
          },
        });
      }
    }

    // Try to fetch image with webp fallback
    const imageResult = await fetchImageWithFallback(filename, validDuration, isHeadRequest);

    if (!imageResult) {
      return NextResponse.json({ 
        success: false,
        error: 'Image not found',
        path: decodedPath,
        filename: filename
      }, { status: 404 });
    }

    if (isHeadRequest) {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Content-Type': imageResult.contentType,
          'Cache-Control': 'public, max-age=3600',
          'X-Cache': 'MISS',
          'X-Mobile-Endpoint': 'true',
        },
      });
    }

    // Cache image in Redis for 4 hours (convert to base64 for storage)
    // Use the actual filename that was successfully fetched
    const base64Image = Buffer.from(imageResult.imageBuffer!).toString('base64');
    await modernRedisCache.cacheImage(imageResult.actualFilename, base64Image, 14400);

    // Return the image with proper headers
    return new NextResponse(imageResult.imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': imageResult.contentType,
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'Content-Length': imageResult.imageBuffer!.byteLength.toString(),
        'X-Cache': 'MISS', // Indicate cache miss
        'X-Mobile-Endpoint': 'true',
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch image',
      path: path
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleImageRequest(request, false);
}

export async function HEAD(request: NextRequest) {
  return handleImageRequest(request, true);
}