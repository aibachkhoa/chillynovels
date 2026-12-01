import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const search = searchParams.get('search') || '';
  const genre = searchParams.get('genre') || '';
  const author = searchParams.get('author') || '';
  const sortBy = searchParams.get('sortBy') || 'title'; // title, author, updated
  const sortOrder = searchParams.get('sortOrder') || 'asc'; // asc, desc

  // Validate parameters
  const validatedPage = Math.max(1, page);
  const validatedLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page

  try {
    // Get all novels first (we'll implement pagination logic here)
    const allNovels = await cachedFirestoreService.getNovels('all_novels', true);
    
    if (!allNovels || allNovels.length === 0) {
      return NextResponse.json({
        novels: [],
        pagination: {
          page: validatedPage,
          limit: validatedLimit,
          total: 0,
          totalPages: 0,
          hasNext: false,
          hasPrev: false
        },
        filters: {
          search,
          genre,
          author,
          sortBy,
          sortOrder
        }
      });
    }

    // Filter novels based on search criteria
    let filteredNovels = [...allNovels];

    // Search filter (title or author)
    if (search.trim()) {
      const searchTerm = search.toLowerCase().trim();
      filteredNovels = filteredNovels.filter(novel => 
        novel.title?.toLowerCase().includes(searchTerm) ||
        novel.author?.toLowerCase().includes(searchTerm)
      );
    }

    // Genre filter
    if (genre.trim()) {
      const genreFilter = genre.toLowerCase().trim();
      filteredNovels = filteredNovels.filter(novel => 
        novel.genres?.some((g: string) => g.toLowerCase().includes(genreFilter))
      );
    }

    // Author filter
    if (author.trim()) {
      const authorFilter = author.toLowerCase().trim();
      filteredNovels = filteredNovels.filter(novel => 
        novel.author?.toLowerCase().includes(authorFilter)
      );
    }

    // Sort novels
    filteredNovels.sort((a, b) => {
      let compareValue = 0;
      
      switch (sortBy) {
        case 'title':
          compareValue = (a.title || '').localeCompare(b.title || '');
          break;
        case 'author':
          compareValue = (a.author || '').localeCompare(b.author || '');
          break;
        case 'updated':
          // Fallback to title sorting if no updated field
          compareValue = (a.title || '').localeCompare(b.title || '');
          break;
        default:
          compareValue = (a.title || '').localeCompare(b.title || '');
      }
      
      return sortOrder === 'desc' ? -compareValue : compareValue;
    });

    // Calculate pagination
    const total = filteredNovels.length;
    const totalPages = Math.ceil(total / validatedLimit);
    const startIndex = (validatedPage - 1) * validatedLimit;
    const endIndex = startIndex + validatedLimit;
    
    // Get novels for current page
    const paginatedNovels = filteredNovels.slice(startIndex, endIndex);

    // Format response for mobile
    const formattedNovels = paginatedNovels.map(novel => {
      // Calculate total chapters from sections
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        summary: novel.summary,
        cover: novel.novel_cover || null,
        genres: novel.genres || [],
        sections: novel.sections || [],
        totalChapters,
        // Add computed fields for mobile convenience
        hasChapters: totalChapters > 0,
        latestSection: novel.sections && novel.sections.length > 0 
          ? novel.sections[novel.sections.length - 1] 
          : null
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
      filters: {
        search,
        genre,
        author,
        sortBy,
        sortOrder
      },
      cached: true,
      source: 'api_novels_list'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch novels list',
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