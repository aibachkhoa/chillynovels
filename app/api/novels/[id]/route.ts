import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: novelId } = await params;

  if (!novelId) {
    return NextResponse.json({ error: 'Novel ID is required' }, { status: 400 });
  }

  try {
    // This service automatically falls back to database if Redis fails
    const novel = await cachedFirestoreService.getNovelById(novelId, true);
    
    if (!novel) {
      return NextResponse.json({ error: 'Novel not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      novel,
      cached: true, // Indicates this endpoint supports caching with fallback
      source: 'api_with_cache_fallback'
    });
  } catch (error) {
    return NextResponse.json({ 
      error: 'Failed to fetch novel' 
    }, { status: 500 });
  }
}