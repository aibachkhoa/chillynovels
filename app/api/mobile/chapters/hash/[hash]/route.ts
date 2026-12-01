import { NextRequest, NextResponse } from 'next/server';
import { backblazeService } from '@/app/lib/backblazeService';
import { modernRedisCache } from '@/app/lib/redisClient';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hash: string }> }
) {
  const { hash } = await params;
  const { searchParams } = new URL(request.url);
  
  // Mobile-specific parameters
  const format = searchParams.get('format') || 'text'; // text, json
  const includeMetadata = searchParams.get('metadata') === 'true';

  if (!hash) {
    return NextResponse.json({ 
      success: false,
      error: 'Hash is required' 
    }, { status: 400 });
  }

  try {
    // Try Redis cache first
    const cachedContent = await modernRedisCache.getCachedChapterContent(hash);
    if (cachedContent) {
      if (format === 'json') {
        return NextResponse.json({
          success: true,
          content: cachedContent,
          hash: hash,
          cached: true,
          ...(includeMetadata && {
            metadata: {
              length: cachedContent.length,
              estimatedReadTime: Math.ceil(cachedContent.split(' ').length / 200), // minutes
              paragraphs: cachedContent.split('\n\n').length
            }
          })
        });
      }
      
      return new NextResponse(cachedContent, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
          'X-Cache': 'HIT',
          'X-Content-Hash': hash,
        },
      });
    }

    // Get content from Backblaze B2
    const contentUrl = await backblazeService.getContentUrl(hash, 3600);
    
    if (!contentUrl) {
      return NextResponse.json({ 
        success: false,
        error: 'Content not found',
        hash: hash
      }, { status: 404 });
    }

    // Fetch content from Backblaze B2
    const response = await fetch(contentUrl);
    
    if (!response.ok) {
      return NextResponse.json({ 
        success: false,
        error: 'Failed to fetch content',
        status: response.status
      }, { status: 500 });
    }

    const content = await response.text();
    
    // Cache content in Redis for 2 hours
    await modernRedisCache.cacheChapterContent(hash, content, 7200);
    
    // Return based on format preference
    if (format === 'json') {
      return NextResponse.json({
        success: true,
        content: content,
        hash: hash,
        cached: false,
        ...(includeMetadata && {
          metadata: {
            length: content.length,
            estimatedReadTime: Math.ceil(content.split(' ').length / 200), // minutes
            paragraphs: content.split('\n\n').length,
            source: 'backblaze'
          }
        })
      });
    }
    
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
        'X-Cache': 'MISS',
        'X-Content-Hash': hash,
        'X-Content-Length': content.length.toString(),
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch chapter content'
    }, { status: 500 });
  }
}