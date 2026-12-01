import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: novelId } = await params;
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const sectionId = searchParams.get('sectionId');
  const includeSections = searchParams.get('includeSections') !== 'false'; // Default true
  const includeContent = searchParams.get('includeContent') === 'true'; // Default false

  if (!novelId) {
    return NextResponse.json({ 
      success: false,
      error: 'Novel ID is required' 
    }, { status: 400 });
  }

  try {
    // Get novel detail with sections and chapters
    const novel = await cachedFirestoreService.getNovelById(novelId, true);
    
    if (!novel) {
      return NextResponse.json({ 
        success: false,
        error: 'Novel not found' 
      }, { status: 404 });
    }

    // If specific section requested
    if (sectionId) {
      const section = novel.sections?.find(s => s.sect_id === sectionId);
      if (!section) {
        return NextResponse.json({ 
          success: false,
          error: 'Section not found' 
        }, { status: 404 });
      }

      const formattedChapters = section.chapters?.map((chapter, index) => ({
        id: chapter.chapter_id,
        name: chapter.chapter_name,
        link: chapter.chapter_link,
        notes: chapter.notes,
        hasNext: chapter.hasNext,
        hash: chapter.hash,
        sectionId: section.sect_id,
        sectionTitle: section.sect_title,
        sectionIndex: section.sect_index,
        chapterIndex: index + 1,
        // Mobile-friendly navigation
        navigation: {
          isFirst: index === 0,
          isLast: index === (section.chapters?.length || 1) - 1,
          nextChapter: index < (section.chapters?.length || 1) - 1 
            ? section.chapters?.[index + 1] 
            : null,
          prevChapter: index > 0 
            ? section.chapters?.[index - 1] 
            : null
        }
      })) || [];

      return NextResponse.json({
        success: true,
        novelId,
        section: {
          id: section.sect_id,
          title: section.sect_title,
          index: section.sect_index,
          cover: section.volume_cover,
          chaptersCount: section.chapters?.length || 0
        },
        chapters: formattedChapters,
        meta: {
          type: 'section-chapters',
          novelTitle: novel.title,
          novelAuthor: novel.author,
          sectionTitle: section.sect_title
        },
        source: 'api_novel_chapters'
      });
    }

    // Return all chapters organized by sections
    const allSections = novel.sections?.map(section => {
      const formattedChapters = section.chapters?.map((chapter, index) => ({
        id: chapter.chapter_id,
        name: chapter.chapter_name,
        link: chapter.chapter_link,
        notes: chapter.notes,
        hasNext: chapter.hasNext,
        hash: chapter.hash,
        sectionId: section.sect_id,
        sectionTitle: section.sect_title,
        sectionIndex: section.sect_index,
        chapterIndex: index + 1,
        // Global chapter number across all sections
        globalIndex: (novel.sections?.slice(0, section.sect_index - 1) || [])
          .reduce((total, prevSection) => total + (prevSection.chapters?.length || 0), 0) + index + 1,
        // Mobile-friendly navigation
        navigation: {
          isFirst: section.sect_index === 1 && index === 0,
          isLast: section.sect_index === novel.sections?.length && 
                  index === (section.chapters?.length || 1) - 1
        }
      })) || [];

      return {
        id: section.sect_id,
        title: section.sect_title,
        index: section.sect_index,
        cover: section.volume_cover,
        chaptersCount: section.chapters?.length || 0,
        chapters: includeSections ? formattedChapters : []
      };
    }) || [];

    // Calculate total chapters
    const totalChapters = allSections.reduce((total, section) => 
      total + section.chaptersCount, 0
    );

    // Create flat chapter list for mobile convenience
    const flatChapterList = allSections.flatMap(section => 
      section.chapters || []
    );

    return NextResponse.json({
      success: true,
      novelId,
      novel: {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        cover: novel.novel_cover,
        summary: novel.summary,
        genres: novel.genres || []
      },
      sections: allSections,
      chapters: flatChapterList, // Flat list for easier mobile navigation
      statistics: {
        totalSections: allSections.length,
        totalChapters,
        sectionsWithChapters: allSections.filter(s => s.chaptersCount > 0).length,
        averageChaptersPerSection: allSections.length > 0 
          ? Math.round(totalChapters / allSections.length) 
          : 0
      },
      meta: {
        type: 'novel-chapters',
        novelTitle: novel.title,
        novelAuthor: novel.author,
        includeSections,
        includeContent
      },
      cached: true,
      source: 'api_novel_chapters'
    });

  } catch (error) {
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch novel chapters',
      novelId
    }, { status: 500 });
  }
}