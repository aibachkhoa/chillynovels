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
    // Get recent novels from cached service
    const recentNovels = await cachedFirestoreService.getRecentNovels(validatedLimit * validatedPage, true);
    
    if (!recentNovels || recentNovels.length === 0) {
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
        source: 'api_recent_novels'
      });
    }

    // Calculate pagination
    const total = recentNovels.length;
    const totalPages = Math.ceil(total / validatedLimit);
    const startIndex = (validatedPage - 1) * validatedLimit;
    const endIndex = startIndex + validatedLimit;
    
    // Get novels for current page
    const paginatedNovels = recentNovels.slice(startIndex, endIndex);

    // Format response for mobile
    const formattedNovels = paginatedNovels.map(novel => {
      // Calculate total chapters from sections
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      // Generate mock update info (since we don't have real timestamps)
      const mockUpdateDays = Math.floor(Math.random() * 7) + 1;
      const mockUpdateHours = Math.floor(Math.random() * 24);
      const updateText = mockUpdateDays === 1 && mockUpdateHours < 12 
        ? `${mockUpdateHours} giờ trước` 
        : `${mockUpdateDays} ngày trước`;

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
        // Add recent update info for mobile UI
        updateInfo: {
          lastUpdate: updateText,
          isNew: mockUpdateDays <= 1,
          isRecent: mockUpdateDays <= 3,
          badge: mockUpdateDays <= 1 ? 'mới' : mockUpdateDays <= 3 ? 'cập nhật' : null
        },
        // Latest chapter info if available
        latestChapter: novel.sections && novel.sections.length > 0 
          ? (() => {
              const lastSection = novel.sections[novel.sections.length - 1];
              const lastChapter = lastSection.chapters && lastSection.chapters.length > 0 
                ? lastSection.chapters[lastSection.chapters.length - 1]
                : null;
              return lastChapter ? {
                sectionId: lastSection.sect_id,
                sectionTitle: lastSection.sect_title,
                chapterId: lastChapter.chapter_id,
                chapterName: lastChapter.chapter_name
              } : null;
            })()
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
      meta: {
        type: 'recent',
        description: 'Recently updated novels',
        lastUpdated: new Date().toISOString()
      },
      cached: true,
      source: 'api_recent_novels'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch recent novels',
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