import { cachedFirestoreService } from '../../lib/cachedFirestoreService';
import Link from 'next/link';
import Footer from '../../components/Footer';
import { notFound } from 'next/navigation';
import ChapterReader from '../../components/ChapterReader';

export default async function ChapterPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>,
  searchParams: Promise<{ novelId?: string; sectionId?: string; novelTitle?: string }>
}) {
  const { id } = await params;
  const { novelId, sectionId, novelTitle } = searchParams ? await searchParams : { 
    novelId: undefined, 
    sectionId: undefined,
    novelTitle: undefined 
  };
  
  const chapter = await cachedFirestoreService.getChapterDetail(String(id), String(novelId), String(sectionId));
  if (!chapter) return notFound();

  return (
    <>
      <ChapterReader
        chapter={chapter}
        novelId={String(novelId || '')}
        sectionId={String(sectionId || '')}
        novelTitle={novelTitle}
      />
      <Footer />
    </>
  );
}