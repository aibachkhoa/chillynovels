import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';
import { formatCoverUrl } from '@/app/lib/mobileUtils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: novelId } = await params;
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters for mobile optimization
  const includeChapters = searchParams.get('includeChapters') !== 'false'; // Default true
  const chaptersLimit = parseInt(searchParams.get('chaptersLimit') || '50');
  const includeRelated = searchParams.get('includeRelated') === 'true'; // Default false

  if (!novelId) {
    return NextResponse.json({ 
      success: false,
      error: 'Novel ID is required' 
    }, { status: 400 });
  }

  try {
    // Get novel detail
    const novel = await cachedFirestoreService.getNovelById(novelId, true);
    
    if (!novel) {
      return NextResponse.json({ 
        success: false,
        error: 'Novel not found' 
      }, { status: 404 });
    }

    // Calculate statistics
    const totalChapters = novel.sections?.reduce((total, section) => {
      return total + (section.chapters?.length || 0);
    }, 0) || 0;

    const totalSections = novel.sections?.length || 0;

    // Format sections for mobile
    const formattedSections = novel.sections?.map(section => ({
      id: section.sect_id,
      title: section.sect_title,
      index: section.sect_index,
      cover: section.volume_cover,
      chaptersCount: section.chapters?.length || 0,
      // Include first few chapters for preview if requested
      chapters: includeChapters ? (section.chapters?.slice(0, chaptersLimit).map((chapter, index) => ({
        id: chapter.chapter_id,
        name: chapter.chapter_name,
        link: chapter.chapter_link,
        notes: chapter.notes,
        hasNext: chapter.hasNext,
        hash: chapter.hash,
        chapterIndex: index + 1,
        isFirst: index === 0,
        isLast: index === (section.chapters?.length || 1) - 1
      })) || []) : []
    })) || [];

    // Get latest chapter info for mobile "Continue Reading" feature
    const latestSection = novel.sections && novel.sections.length > 0 
      ? novel.sections[novel.sections.length - 1] 
      : null;

    const latestChapter = latestSection?.chapters && latestSection.chapters.length > 0
      ? latestSection.chapters[latestSection.chapters.length - 1]
      : null;

    // Format novel data for mobile
    const mobileNovelData = {
      id: novel.novel_id,
      title: novel.title,
      author: novel.author,
      summary: novel.summary,
      cover: formatCoverUrl(novel.novel_cover),
      genres: novel.genres || [],
      
      // Statistics for mobile UI
      statistics: {
        totalSections,
        totalChapters,
        hasContent: totalChapters > 0,
        averageChaptersPerSection: totalSections > 0 ? Math.round(totalChapters / totalSections) : 0
      },

      // Sections and chapters data
      sections: formattedSections,

      // Reading information for mobile
      readingInfo: {
        latestChapter: latestChapter ? {
          sectionId: latestSection?.sect_id,
          sectionTitle: latestSection?.sect_title,
          chapterId: latestChapter.chapter_id,
          chapterName: latestChapter.chapter_name,
          hash: latestChapter.hash
        } : null,
        firstChapter: novel.sections?.[0]?.chapters?.[0] ? {
          sectionId: novel.sections[0].sect_id,
          sectionTitle: novel.sections[0].sect_title,
          chapterId: novel.sections[0].chapters[0].chapter_id,
          chapterName: novel.sections[0].chapters[0].chapter_name,
          hash: novel.sections[0].chapters[0].hash
        } : null
      },

      // Mobile UI helpers
      ui: {
        shortTitle: novel.title && novel.title.length > 30 
          ? novel.title.substring(0, 30) + '...' 
          : novel.title,
        shortSummary: novel.summary && novel.summary.length > 150 
          ? novel.summary.substring(0, 150) + '...' 
          : novel.summary,
        primaryGenre: novel.genres?.[0] || null,
        genreCount: novel.genres?.length || 0,
        statusText: totalChapters > 0 ? 'Có nội dung' : 'Chưa có chương',
        canRead: totalChapters > 0
      }
    };

    // Get related novels if requested (optional for performance)
    let relatedNovels: any[] = [];
    if (includeRelated && novel.genres && novel.genres.length > 0) {
      try {
        const allNovels = await cachedFirestoreService.getNovels('all_novels', true);
        relatedNovels = (allNovels || [])
          .filter(n => n.novel_id !== novelId)
          .filter(n => n.genres?.some(genre => novel.genres?.includes(genre)))
          .slice(0, 6)
          .map(n => ({
            id: n.novel_id,
            title: n.title,
            author: n.author,
            cover: formatCoverUrl(n.novel_cover),
            genres: (n.genres || []).slice(0, 2)
          }));
      } catch (error) {
        // Silently handle related novels fetch error
      }
    }

    return NextResponse.json({
      success: true,
      novel: mobileNovelData,
      relatedNovels,
      meta: {
        type: 'mobile-novel-detail',
        includeChapters,
        chaptersLimit,
        includeRelated,
        relatedCount: relatedNovels.length,
        generatedAt: new Date().toISOString()
      },
      cached: true,
      source: 'api_mobile_novel_detail'
    });

  } catch (error) {
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch novel detail',
      novelId
    }, { status: 500 });
  }
}