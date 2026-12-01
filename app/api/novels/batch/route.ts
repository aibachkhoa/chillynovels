import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const idsParam = searchParams.get('ids');

  if (!idsParam) {
    return NextResponse.json({ 
      error: 'Novel IDs are required. Use ?ids=id1,id2,id3' 
    }, { status: 400 });
  }

  const novelIds = idsParam.split(',').map(id => id.trim()).filter(id => id.length > 0);

  if (novelIds.length === 0) {
    return NextResponse.json({ 
      error: 'No valid novel IDs provided' 
    }, { status: 400 });
  }

  const limitedIds = novelIds.slice(0, 100);

  try {
    const novelPromises = limitedIds.map(async (novelId) => {
      try {
        const novel = await cachedFirestoreService.getNovelById(novelId, true);
        if (novel) {
          return {
            id: novel.novel_id,
            novel_id: novel.novel_id,
            title: novel.title,
            author: novel.author,
            summary: novel.summary || '',
            cover: novel.novel_cover || null,
            genres: novel.genres || []
          };
        }
        return null;
      } catch (error) {
        console.error(`Error fetching novel ${novelId}:`, error);
        return null;
      }
    });

    const novels = (await Promise.all(novelPromises)).filter(n => n !== null);

    return NextResponse.json({ 
      success: true,
      novels,
      count: novels.length,
      requested: limitedIds.length
    });
  } catch (error) {
    return NextResponse.json({ 
      success: false,
      error: 'Failed to fetch novels',
      novels: []
    }, { status: 500 });
  }
}

