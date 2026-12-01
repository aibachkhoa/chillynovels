import NovelDetailClient from '../../components/NovelDetailClient';
import { cachedFirestoreService } from '../../lib/cachedFirestoreService';
import { ratingService } from '../../lib/ratingService';
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  
  // Try to fetch novel for metadata, but don't block if it fails
  // Return default metadata immediately to avoid blocking
  try {
    const novel = await cachedFirestoreService.getNovelById(id);
    
    if (novel) {
      return {
        title: `${novel.title} - ${novel.author} | ChillyNovels`,
        description: `Đọc truyện ${novel.title} của tác giả ${novel.author}. ${novel.summary ? novel.summary.slice(0, 150) + '...' : 'Truyện hay, cập nhật thường xuyên tại ChillyNovels.'}`,
        keywords: `${novel.title}, ${novel.author}, truyện, tiểu thuyết, ${novel.genres?.join(', ') || ''}`,
        openGraph: {
          title: `${novel.title} - ${novel.author}`,
          description: novel.summary || `Đọc truyện ${novel.title} tại ChillyNovels`,
          images: novel.novel_cover ? [{ url: novel.novel_cover }] : [],
          type: 'book'
        }
      };
    }
  } catch (error) {
    // If metadata fetch fails, return default - don't block rendering
  }
  
  // Default metadata - page will render immediately
  return {
    title: 'Đọc truyện - ChillyNovels',
    description: 'Đọc truyện hay, cập nhật thường xuyên tại ChillyNovels.'
  };
}

export default async function NovelDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  // Render immediately - don't block on data fetching
  // Client component will handle data loading in parallel
  // Schema.org data will be added by client component after data loads
  
  return <NovelDetailClient novelId={id} />;
}
