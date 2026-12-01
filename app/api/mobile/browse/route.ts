import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';
import { formatCoverUrl } from '@/app/lib/mobileUtils';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const category = searchParams.get('category') || 'all'; // all, popular, top-rated, recent
  const genre = searchParams.get('genre') || '';
  const limit = parseInt(searchParams.get('limit') || '20');
  const page = parseInt(searchParams.get('page') || '1');
  const search = searchParams.get('search') || '';

  // Validate parameters
  const validatedLimit = Math.min(Math.max(1, limit), 50); // Max 50 for mobile
  const validatedPage = Math.max(1, page);

  try {
    let novels: any[] = [];
    let totalAvailable = 0;

    // Get novels based on category
    switch (category) {
      case 'popular':
        novels = await cachedFirestoreService.getPopularNovels(validatedLimit * 2, true);
        break;
      case 'top-rated':
        novels = await cachedFirestoreService.getTopRatedNovels(validatedLimit * 2, true);
        break;
      case 'recent':
        novels = await cachedFirestoreService.getRecentNovels(validatedLimit * 2, true);
        break;
      case 'all':
      default:
        novels = await cachedFirestoreService.getNovels('all_novels', true);
        break;
    }

    if (!novels) novels = [];
    totalAvailable = novels.length;

    // Apply search filter
    if (search.trim()) {
      const searchTerm = search.toLowerCase().trim();
      novels = novels.filter(novel => 
        novel.title?.toLowerCase().includes(searchTerm) ||
        novel.author?.toLowerCase().includes(searchTerm)
      );
    }

    // Apply genre filter
    if (genre.trim()) {
      const genreFilter = genre.toLowerCase().trim();
      novels = novels.filter(novel => 
        novel.genres?.some((g: string) => g.toLowerCase().includes(genreFilter))
      );
    }

    // Calculate pagination
    const total = novels.length;
    const totalPages = Math.ceil(total / validatedLimit);
    const startIndex = (validatedPage - 1) * validatedLimit;
    const endIndex = startIndex + validatedLimit;
    
    // Get novels for current page
    const paginatedNovels = novels.slice(startIndex, endIndex);

    // Format novels for mobile browsing
    const mobileNovels = paginatedNovels.map((novel, index) => {
            const totalChapters = novel.sections?.reduce((total: number, section: any) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        cover: formatCoverUrl(novel.novel_cover),
        genres: (novel.genres || []).slice(0, 3), // Limit genres for mobile UI
        totalChapters,
        hasChapters: totalChapters > 0,
        
        // Mobile UI optimizations
        ui: {
          shortTitle: novel.title && novel.title.length > 40 
            ? novel.title.substring(0, 40) + '...' 
            : novel.title,
          primaryGenre: novel.genres?.[0] || null,
          statusBadge: totalChapters > 0 ? `${totalChapters} chương` : 'Chưa có chương',
          canRead: totalChapters > 0
        },

        // Add category-specific data
        ...(category === 'top-rated' && {
          ranking: startIndex + index + 1,
          rankingBadge: {
            position: startIndex + index + 1,
            icon: index < 3 ? '🏆' : '⭐'
          }
        }),

        ...(category === 'recent' && {
          updateInfo: {
            badge: Math.random() > 0.5 ? 'mới' : 'cập nhật',
            isNew: Math.random() > 0.7
          }
        })
      };
    });

    // Get available genres for filtering
    const availableGenres = Array.from(
      new Set(
        novels.flatMap(novel => novel.genres || [])
      )
    ).sort().slice(0, 20); // Limit for mobile performance

    return NextResponse.json({
      success: true,
      novels: mobileNovels,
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
      filters: {
        category,
        genre,
        search,
        appliedFilters: {
          hasSearch: !!search.trim(),
          hasGenre: !!genre.trim(),
          activeFiltersCount: (search.trim() ? 1 : 0) + (genre.trim() ? 1 : 0)
        }
      },
      meta: {
        type: 'mobile-browse',
        category,
        totalAvailable,
        filteredTotal: total,
        availableGenres,
        generatedAt: new Date().toISOString()
      },
      cached: true,
      source: 'api_mobile_browse'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch browse data',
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