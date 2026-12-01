'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, User } from 'lucide-react';
import Pagination from '../../components/Pagination';
import LoadingSkeleton from '../../components/LoadingSkeleton';
import { scrollToTop } from '../../lib/paginationUtils';
import Footer from '../../components/Footer';

interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
  genres?: string[];
}

const GENRE_NOVELS_PER_PAGE = 18;

export default function GenrePage() {
  const params = useParams();
  const genreName = decodeURIComponent(params.name as string);
  
  const [novels, setNovels] = useState<Novel[]>([]);
  const [displayedNovels, setDisplayedNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [genreInfo, setGenreInfo] = useState<any>(null);
  const [allNovelIds, setAllNovelIds] = useState<string[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);

  const truncateTitle = (title: string, maxLength: number = 60) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };

  useEffect(() => {
    const fetchGenreInfo = async () => {
      setNovels([]);
      setAllNovelIds([]);
      setTotalCount(0);
      setCurrentPage(1);
      setLoading(true);
      
      try {
        const genreResponse = await fetch(`/api/genres?fromCollection=true&includeCount=true`);
        const genreData = await genreResponse.json();
        
        if (genreData.success) {
          const genre = genreData.genres.find((g: any) => g.name === genreName);
          if (genre) {
            setGenreInfo(genre);
            if (genre.novel_ids && genre.novel_ids.length > 0) {
              setAllNovelIds(genre.novel_ids);
              setTotalCount(genre.novel_ids.length);
            } else {
              setAllNovelIds([]);
              setTotalCount(0);
              setLoading(false);
            }
          } else {
            const response = await fetch(`/api/novels?genre=${encodeURIComponent(genreName)}&limit=1000`);
            if (response.ok) {
              const data = await response.json();
              const novelIds = (data.novels || []).map((novel: any) => novel.novel_id || novel.id).filter(Boolean);
              setAllNovelIds(novelIds);
              setTotalCount(novelIds.length);
            } else {
              setLoading(false);
            }
          }
        } else {
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching genre info:', error);
        setAllNovelIds([]);
        setTotalCount(0);
        setLoading(false);
      }
    };

    if (genreName) {
      fetchGenreInfo();
    }
  }, [genreName]);

  useEffect(() => {
    const loadNovelsForPage = async () => {
      if (allNovelIds.length === 0) {
        setLoading(false);
        return;
      }

      const neededCount = currentPage * GENRE_NOVELS_PER_PAGE;
      
      if (novels.length >= neededCount) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const startIndex = novels.length;
        const endIndex = Math.min(neededCount, allNovelIds.length);
        const idsToLoad = allNovelIds.slice(startIndex, endIndex);

        if (idsToLoad.length === 0) {
          setLoading(false);
          return;
        }

        const BATCH_SIZE = 100;
        const loadedNovels: Novel[] = [];

        for (let i = 0; i < idsToLoad.length; i += BATCH_SIZE) {
          const batchIds = idsToLoad.slice(i, i + BATCH_SIZE);
          const idsParam = batchIds.join(',');
          const response = await fetch(`/api/novels/batch?ids=${encodeURIComponent(idsParam)}`);
          
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.novels) {
              const batchNovels = data.novels.map((novel: any) => ({
                id: novel.id || novel.novel_id,
                title: novel.title,
                author: novel.author,
                summary: novel.summary || '',
                cover: novel.cover || null,
                genres: novel.genres || []
              })) as Novel[];
              loadedNovels.push(...batchNovels);
            }
          } else {
            console.error(`Failed to fetch novels batch:`, response.statusText);
          }
        }

        setNovels(prev => [...prev, ...loadedNovels]);
      } catch (error) {
        console.error('Error loading novels for page:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNovelsForPage();
  }, [currentPage, allNovelIds, novels.length]);

  useEffect(() => {
    const startIndex = (currentPage - 1) * GENRE_NOVELS_PER_PAGE;
    const endIndex = startIndex + GENRE_NOVELS_PER_PAGE;
    setDisplayedNovels(novels.slice(startIndex, endIndex));
  }, [novels, currentPage]);

  const totalPages = Math.ceil(totalCount / GENRE_NOVELS_PER_PAGE);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToTop();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <Link 
                href="/" 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                  Thể loại: {genreName}
                </h1>
                {(genreInfo || totalCount > 0) && (
                  <p className="text-sm text-gray-600 mt-1">
                    {totalCount || genreInfo?.count || 0} truyện
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <LoadingSkeleton type="grid" count={GENRE_NOVELS_PER_PAGE} />
        ) : novels.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Không tìm thấy truyện
            </h2>
            <p className="text-gray-500 mb-6">
              Không có truyện nào thuộc thể loại "{genreName}"
            </p>
            <Link
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Về trang chủ
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6 mb-8">
              {displayedNovels.map((novel) => (
                <Link
                  key={novel.id}
                  href={`/novel/${novel.id}`}
                  className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                >
                  <div className="aspect-[3/4] relative overflow-hidden bg-gradient-to-br from-gray-100 to-gray-300">
                    {novel.cover ? (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-300 animate-pulse image-placeholder" />
                        <img
                          src={`/api/image/${encodeURIComponent(novel.cover)}`}
                          alt={novel.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 relative z-10"
                          loading="lazy"
                          decoding="async"
                          onLoad={(e) => {
                            const target = e.target as HTMLImageElement;
                            const placeholder = target.parentElement?.querySelector('.image-placeholder') as HTMLElement;
                            if (placeholder) {
                              placeholder.style.display = 'none';
                            }
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const placeholder = target.parentElement?.querySelector('.image-placeholder') as HTMLElement;
                            if (placeholder) {
                              placeholder.style.display = 'none';
                            }
                            target.style.display = 'none';
                          }}
                        />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <BookOpen className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-semibold text-sm text-gray-800 line-clamp-2 mb-1 group-hover:text-blue-600 transition-colors">
                      {truncateTitle(novel.title, 40)}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-1 flex items-center gap-1">
                      <User className="w-3 h-3" />
                      {novel.author || 'Không rõ'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  );
}

