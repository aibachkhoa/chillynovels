'use client';
import { useEffect, useState } from "react";
import { getPopularNovels } from "../lib/firestoreService";
import { ratingService } from "../lib/ratingService";

import Link from "next/link";
import { Star, Eye, BookOpen, Clock } from "lucide-react";
import { CardLoadingSpinner } from "./LoadingSpinner";

interface Novel {
  novel_id: string;
  title: string;
  author: string;
  novel_cover?: string;
  sections?: Array<{
    chapters?: Array<any>;
  }>;
  rating?: {
    avg_rating: number;
    total_ratings: number;
  };
  totalChapters?: number;
}

export default function PopularNovelsGrid() {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState<number | null>(null);
  const [ratingsLoaded, setRatingsLoaded] = useState(false);
  const novelsPerPage = 12;

  useEffect(() => {
    if (novels.length === 0 || ratingsLoaded) return;
    
    const loadRatings = async () => {
      const novelsWithRatings = await Promise.all(
        novels.map(async (novel) => {
          if (novel.rating) return novel;
          
          try {
            const rating = await ratingService.getNovelRating(novel.novel_id);
            const totalChapters = novel.sections?.reduce((total: number, section) => {
              return total + (section.chapters?.length || 0);
            }, 0) || 0;
            
            return {
              ...novel,
              rating,
              totalChapters
            };
          } catch (error) {
            const totalChapters = novel.sections?.reduce((total: number, section) => {
              return total + (section.chapters?.length || 0);
            }, 0) || 0;
            
            return {
              ...novel,
              rating: { avg_rating: 0, total_ratings: 0 },
              totalChapters
            };
          }
        })
      );
      
      setNovels(novelsWithRatings);
      setRatingsLoaded(true);
    };
    
    loadRatings();
  }, [novels.length, ratingsLoaded]);

  const truncateTitle = (title: string, maxLength: number = 45) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };

  useEffect(() => {
    const loadNovels = async () => {
      const neededCount = page * novelsPerPage;
      
      if (novels.length >= neededCount) {
        setLoading(false);
        return;
      }
      
      setLoading(true);
      setError(null);
      try {
        const limit = neededCount;
        
        try {
          const response = await fetch(`/api/novels/popular?limit=${limit}`);
          if (response.ok) {
            const { novels: cachedPopular } = await response.json();
            if (cachedPopular && cachedPopular.length > 0) {
              setNovels(cachedPopular);
              setRatingsLoaded(false);
              if (cachedPopular.length < limit) {
                setTotalCount(cachedPopular.length);
              }
              setLoading(false);
              return;
            }
          }
        } catch (apiError) {
          // Fallback to direct database
        }

        const data = await getPopularNovels(limit);
        if (data) {
          setNovels(data);
          setRatingsLoaded(false);
          if (data.length < limit) {
            setTotalCount(data.length);
          }
        }
      } catch (error) {
        setError('Không thể tải danh sách truyện');
        setNovels([]);
      } finally {
        setLoading(false);
      }
    };
    
    loadNovels();
  }, [page]);

  const novelsToShow = novels.slice((page - 1) * novelsPerPage, page * novelsPerPage);
  
  const totalPages = totalCount !== null 
    ? Math.ceil(totalCount / novelsPerPage)
    : novels.length >= page * novelsPerPage 
      ? page + 1
      : Math.ceil(novels.length / novelsPerPage);

  return (
    <div className="w-full">
      {/* Section Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Truyện phổ biến
          </span>
        </h2>
        <p className="text-gray-600">Những tác phẩm được yêu thích nhất</p>
        <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-4 rounded-full"></div>
      </div>
      
      {/* Loading State */}
      {loading ? (
        <CardLoadingSpinner />
      ) : error ? (
        <div className="text-center py-12">
          <div className="text-red-600 text-lg mb-4">{error}</div>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            Thử lại
          </button>
        </div>
      ) : (
        <>
          {/* Novels Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 lg:gap-6">
            {novelsToShow.map((novel, idx) => (
          <Link
            key={novel.novel_id || idx}
            href={`/novel/${novel.novel_id}`}
            prefetch={true}
            className="group block"
          >
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
              {/* Cover Image */}
              <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-purple-50">
                {novel.novel_cover ? (
                  <img
                    src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                    alt={novel.title}
                    className="w-full h-48 md:h-56 lg:h-64 object-cover object-center transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-48 md:h-56 lg:h-64 flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-gray-300" />
                  </div>
                )}
                
                {/* Overlay with stats */}
                {novel.rating && (novel.rating.avg_rating > 0 || novel.rating.total_ratings > 0) && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="flex items-center justify-between text-white text-xs">
                        <div className="flex items-center space-x-2">
                          {novel.rating.avg_rating > 0 && (
                            <div className="flex items-center space-x-1">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span>{novel.rating.avg_rating.toFixed(1)}</span>
                              {novel.rating.total_ratings > 0 && (
                                <span className="text-gray-300">({novel.rating.total_ratings})</span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Hot badge */}
                <div className="absolute top-2 right-2">
                  <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                    HOT
                  </div>
                </div>

                {/* Ranking badge */}
                <div className="absolute top-2 left-2">
                  <div className="bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold px-2 py-1 rounded-full shadow-lg">
                    #{idx + 1}
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-3 lg:p-4 flex-1 flex flex-col">
                <h3 
                  className="font-bold text-sm lg:text-base text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200 min-h-[2.5rem] flex items-start"
                  title={novel.title}
                >
                  {truncateTitle(novel.title, 45)}
                </h3>
                
                <div className="flex items-center text-xs text-gray-500 mb-3">
                  <span className="italic">{novel.author}</span>
                </div>

                {/* Stats Row */}
                <div className="mt-auto">
                  <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="w-3 h-3" />
                      <span>{novel.totalChapters || novel.sections?.reduce((total: number, section) => total + (section.chapters?.length || 0), 0) || 0} chương</span>
                    </div>
                    {novel.rating && novel.rating.avg_rating > 0 && (
                      <div className="flex items-center space-x-1">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3 h-3 ${i < Math.floor(novel.rating!.avg_rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                            />
                          ))}
                        </div>
                        <span className="ml-1 text-yellow-600 font-medium">
                          {novel.rating.avg_rating.toFixed(1)}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {novel.totalChapters && novel.totalChapters > 0 && (
                    <div className="text-xs text-gray-500 mt-1">
                      {novel.totalChapters} chương
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Link>
        ))}
          </div>
          
          {/* Modern Pagination */}
          {totalPages > 1 && (
        <div className="flex justify-center items-center gap-3 mt-12">
          {/* Previous Button */}
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
              page === 1 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 shadow-sm hover:shadow-md'
            }`}
          >
            <span>←</span>
            <span className="hidden sm:inline">Trước</span>
          </button>

          {/* Page Numbers */}
          <div className="flex items-center gap-1">
            {(() => {
              const buttons = [];
              const maxVisible = 5;
              let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
              let endPage = Math.min(totalPages, startPage + maxVisible - 1);
              
              if (endPage - startPage + 1 < maxVisible) {
                startPage = Math.max(1, endPage - maxVisible + 1);
              }

              // First page + ellipsis
              if (startPage > 1) {
                buttons.push(
                  <button
                    key={1}
                    onClick={() => setPage(1)}
                    className="w-10 h-10 rounded-lg font-medium transition-all duration-200 bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                  >
                    1
                  </button>
                );
                if (startPage > 2) {
                  buttons.push(
                    <span key="ellipsis1" className="px-2 text-gray-400">...</span>
                  );
                }
              }

              // Visible pages
              for (let i = startPage; i <= endPage; i++) {
                buttons.push(
                  <button
                    key={i}
                    onClick={() => setPage(i)}
                    className={`w-10 h-10 rounded-lg font-medium transition-all duration-200 ${
                      i === page
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg'
                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600'
                    }`}
                  >
                    {i}
                  </button>
                );
              }

              // Last page + ellipsis
              if (endPage < totalPages) {
                if (endPage < totalPages - 1) {
                  buttons.push(
                    <span key="ellipsis2" className="px-2 text-gray-400">...</span>
                  );
                }
                buttons.push(
                  <button
                    key={totalPages}
                    onClick={() => setPage(totalPages)}
                    className="w-10 h-10 rounded-lg font-medium transition-all duration-200 bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600"
                  >
                    {totalPages}
                  </button>
                );
              }

              return buttons;
            })()}
          </div>

          {/* Next Button */}
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 ${
              page === totalPages 
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 shadow-sm hover:shadow-md'
            }`}
          >
            <span className="hidden sm:inline">Sau</span>
            <span>→</span>
          </button>
        </div>
      )}

          {/* Page Info */}
          {novels.length > 0 && (
            <div className="text-center mt-4 text-sm text-gray-500">
              Trang {page} / {totalPages} - Hiển thị {novelsToShow.length} trong tổng số {novels.length} truyện
            </div>
          )}
        </>
      )}
    </div>
  );
}
