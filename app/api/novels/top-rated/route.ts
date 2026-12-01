import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const limit = parseInt(searchParams.get('limit') || '20');
  const page = parseInt(searchParams.get('page') || '1');
  
  // Validate parameters
  const validatedLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
  const validatedPage = Math.max(1, page);

  try {
    // Get top rated novels from cached service
    const topRatedNovels = await cachedFirestoreService.getTopRatedNovels(validatedLimit * validatedPage, true);
    
    if (!topRatedNovels || topRatedNovels.length === 0) {
      return NextResponse.json({
        success: true,
        novels: [],
        pagination: {
          page: validatedPage,
          limit: validatedLimit,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false
        },
        source: 'api_top_rated_novels'
      });
    }

    // Calculate pagination
    const total = topRatedNovels.length;
    const totalPages = Math.ceil(total / validatedLimit);
    const startIndex = (validatedPage - 1) * validatedLimit;
    const endIndex = startIndex + validatedLimit;
    
    // Get novels for current page
    const paginatedNovels = topRatedNovels.slice(startIndex, endIndex);

    // Format response for mobile
    const formattedNovels = paginatedNovels.map((novel, index) => {
      // Calculate total chapters from sections
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      // Calculate ranking position
      const ranking = startIndex + index + 1;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        summary: novel.summary,
        cover: novel.novel_cover || null,
        genres: novel.genres || [],
        sections: novel.sections || [],
        totalChapters,
        ranking, // Position in top-rated list
        hasChapters: totalChapters > 0,
        latestSection: novel.sections && novel.sections.length > 0 
          ? novel.sections[novel.sections.length - 1] 
          : null,
        // Add ranking badge info for mobile UI
        rankingBadge: {
          position: ranking,
          color: ranking <= 3 ? 'gold' : ranking <= 10 ? 'silver' : 'bronze',
          icon: ranking === 1 ? '👑' : ranking <= 3 ? '🏆' : ranking <= 10 ? '🥇' : '⭐'
        }
      };
    });

    return NextResponse.json({
      success: true,
      novels: formattedNovels,
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total,
        totalPages,
        hasNext: validatedPage < totalPages,
        hasPrev: validatedPage > 1,
        startIndex: startIndex + 1,
        endIndex: Math.min(endIndex, total)
      },
      meta: {
        type: 'top-rated',
        description: 'Top rated novels based on user ratings and reviews',
        lastUpdated: new Date().toISOString()
      },
      cached: true,
      source: 'api_top_rated_novels'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch top rated novels',
      novels: [],
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false
      }
    }, { status: 500 });
  }
}