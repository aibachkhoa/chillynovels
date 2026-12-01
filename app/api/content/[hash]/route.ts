import { NextRequest, NextResponse } from 'next/server';
import { backblazeService } from '@/app/lib/backblazeService';
import { modernRedisCache } from '@/app/lib/redisClient';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hash: string }> }
) {
  const { hash } = await params;

  if (!hash) {
    return NextResponse.json({ error: 'Hash is required' }, { status: 400 });
  }

  try {
    // Try Redis cache first
    const cachedContent = await modernRedisCache.getCachedChapterContent(hash);
    if (cachedContent) {
      return new NextResponse(cachedContent, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
          'X-Cache': 'HIT', // Indicate cache hit
        },
      });
    }

    // Get content from Backblaze B2 bucket chillynovelsnovels
    const contentUrl = await backblazeService.getContentUrl(hash, 3600); // 1 hour TTL
    
    if (!contentUrl) {
      return NextResponse.json({ error: 'Content not found' }, { status: 404 });
    }

    // Fetch content from Backblaze B2
    const response = await fetch(contentUrl);
    
    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch content' }, { status: 500 });
    }

    const content = await response.text();
    
    // Cache content in Redis for 2 hours
    await modernRedisCache.cacheChapterContent(hash, content, 7200);
    
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
        'X-Cache': 'MISS', // Indicate cache miss
      },
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch chapter content'
    }, { status: 500 });
  }
}
