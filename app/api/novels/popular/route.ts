import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '10');

  try {
    // This service automatically falls back to database if Redis fails
    const novels = await cachedFirestoreService.getPopularNovels(limit, true);
    return NextResponse.json({ 
      novels,
      cached: true, // Indicates this endpoint supports caching with fallback
      source: 'api_with_cache_fallback'
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to fetch popular novels',
      novels: []
    }, { status: 500 });
  }
}