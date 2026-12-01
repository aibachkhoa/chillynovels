import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const query = searchParams.get('q') || searchParams.get('query') || '';
  const limit = parseInt(searchParams.get('limit') || '20');
  const page = parseInt(searchParams.get('page') || '1');
  const type = searchParams.get('type') || 'all'; // all, title, author, genre
  
  // Validate parameters
  const validatedLimit = Math.min(Math.max(1, limit), 100); // Max 100 items per page
  const validatedPage = Math.max(1, page);
  const searchQuery = query.trim();

  // Return early if no search query
  if (!searchQuery) {
    return NextResponse.json({
      success: false,
      error: 'Search query is required',
      novels: [],
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false
      },
      query: {
        text: searchQuery,
        type,
        isEmpty: true
      }
    }, { status: 400 });
  }

  try {
    // Get search results from cached service
    const searchResults = await cachedFirestoreService.searchNovels(searchQuery, validatedLimit * 2, true);
    
    if (!searchResults || searchResults.length === 0) {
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
        query: {
          text: searchQuery,
          type,
          isEmpty: false,
          noResults: true
        },
        source: 'api_search_novels'
      });
    }

    // Further filter based on search type
    let filteredResults = [...searchResults];
    const searchTerm = searchQuery.toLowerCase();

    switch (type) {
      case 'title':
        filteredResults = filteredResults.filter(novel => 
          novel.title?.toLowerCase().includes(searchTerm)
        );
        break;
      case 'author':
        filteredResults = filteredResults.filter(novel => 
          novel.author?.toLowerCase().includes(searchTerm)
        );
        break;
      case 'genre':
        filteredResults = filteredResults.filter(novel => 
          novel.genres?.some((genre: string) => 
            genre.toLowerCase().includes(searchTerm)
          )
        );
        break;
      case 'all':
      default:
        // Results already filtered by the search service
        break;
    }

    // Sort by relevance (exact matches first, then partial matches)
    filteredResults.sort((a, b) => {
      const aTitle = (a.title || '').toLowerCase();
      const bTitle = (b.title || '').toLowerCase();
      const aAuthor = (a.author || '').toLowerCase();
      const bAuthor = (b.author || '').toLowerCase();
      
      // Exact title match gets highest priority
      const aExactTitle = aTitle === searchTerm ? 1000 : 0;
      const bExactTitle = bTitle === searchTerm ? 1000 : 0;
      
      // Title starts with query gets second priority
      const aTitleStarts = aTitle.startsWith(searchTerm) ? 100 : 0;
      const bTitleStarts = bTitle.startsWith(searchTerm) ? 100 : 0;
      
      // Author exact match gets third priority
      const aExactAuthor = aAuthor === searchTerm ? 50 : 0;
      const bExactAuthor = bAuthor === searchTerm ? 50 : 0;
      
      // Calculate relevance scores
      const aScore = aExactTitle + aTitleStarts + aExactAuthor;
      const bScore = bExactTitle + bTitleStarts + bExactAuthor;
      
      return bScore - aScore; // Higher score first
    });

    // Calculate pagination
    const total = filteredResults.length;
    const totalPages = Math.ceil(total / validatedLimit);
    const startIndex = (validatedPage - 1) * validatedLimit;
    const endIndex = startIndex + validatedLimit;
    
    // Get novels for current page
    const paginatedNovels = filteredResults.slice(startIndex, endIndex);

    // Format response for mobile
    const formattedNovels = paginatedNovels.map(novel => {
      // Calculate total chapters from sections
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      // Calculate search relevance info
      const titleMatch = novel.title?.toLowerCase().includes(searchTerm) || false;
      const authorMatch = novel.author?.toLowerCase().includes(searchTerm) || false;
      const genreMatch = novel.genres?.some((genre: string) => 
        genre.toLowerCase().includes(searchTerm)
      ) || false;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        summary: novel.summary,
        cover: novel.novel_cover || null,
        genres: novel.genres || [],
        sections: novel.sections || [],
        totalChapters,
        hasChapters: totalChapters > 0,
        latestSection: novel.sections && novel.sections.length > 0 
          ? novel.sections[novel.sections.length - 1] 
          : null,
        // Add search relevance info for mobile UI
        searchRelevance: {
          titleMatch,
          authorMatch,
          genreMatch,
          matchedGenres: novel.genres?.filter((genre: string) => 
            genre.toLowerCase().includes(searchTerm)
          ) || [],
          relevanceScore: titleMatch ? 'high' : authorMatch ? 'medium' : 'low'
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
      query: {
        text: searchQuery,
        type,
        isEmpty: false,
        noResults: false,
        resultsCount: total
      },
      meta: {
        type: 'search',
        description: `Search results for "${searchQuery}"`,
        searchType: type,
        lastUpdated: new Date().toISOString()
      },
      cached: true,
      source: 'api_search_novels'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to search novels',
      novels: [],
      pagination: {
        page: validatedPage,
        limit: validatedLimit,
        total: 0,
        totalPages: 0,
        hasNext: false,
        hasPrev: false
      },
      query: {
        text: searchQuery,
        type,
        isEmpty: false,
        error: true
      }
    }, { status: 500 });
  }
}