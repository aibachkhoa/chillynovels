'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchNovels } from '../lib/firestoreService';
import { ratingService } from '../lib/ratingService';

interface Novel {
  novel_id: string;
  title: string;
  author: string;
  novel_cover?: string;
  summary?: string;
  genres?: string[];
  avg_rating?: number;
  total_ratings?: number;
}

interface NovelWithScore extends Novel {
  similarityScore?: number;
  hasRelevantCriteria?: boolean;
}

interface RelatedNovelsProps {
  currentNovelId: string;
  currentNovelTitle?: string;
  currentNovelGenres?: string[];
  currentNovelAuthor?: string;
  className?: string;
}

export default function RelatedNovels({ 
  currentNovelId, 
  currentNovelTitle = '',
  currentNovelGenres = [], 
  currentNovelAuthor,
  className = '' 
}: RelatedNovelsProps) {
  const [relatedNovels, setRelatedNovels] = useState<NovelWithScore[]>([]);
  const [loading, setLoading] = useState(true);

  // Hàm tính độ tương đồng giữa 2 title
  const calculateTitleSimilarity = (title1: string, title2: string): number => {
    const normalize = (str: string) => str.toLowerCase().replace(/\s+/g, ' ').trim();
    const t1 = normalize(title1);
    const t2 = normalize(title2);
    
    if (t1 === t2) return 1;
    
    // Tách từ và so sánh
    const words1 = t1.split(' ');
    const words2 = t2.split(' ');
    
    let commonWords = 0;
    const totalWords = Math.max(words1.length, words2.length);
    
    words1.forEach(word1 => {
      if (words2.some(word2 => 
        word1.includes(word2) || word2.includes(word1) || 
        (word1.length > 2 && word2.length > 2 && 
         (word1.substring(0, 3) === word2.substring(0, 3) || 
          word1.substring(word1.length-3) === word2.substring(word2.length-3)))
      )) {
        commonWords++;
      }
    });
    
    return commonWords / totalWords;
  };

  useEffect(() => {
    const fetchRelatedNovels = async () => {
      try {
        setLoading(true);
        let novels: Novel[] = [];
        const usedIds = new Set([currentNovelId]);

        // 1. Lấy tất cả truyện để tính độ tương đồng title
        const allNovels = await fetchNovels();
        const filteredNovels = allNovels.filter(novel => novel.novel_id !== currentNovelId).slice(0, 50);

        if (!filteredNovels || filteredNovels.length === 0) {
          setRelatedNovels([]);
          return;
        }

        // 2. Tính điểm tương đồng cho từng truyện
        const novelsWithScore = await Promise.all(
          filteredNovels.map(async (novel) => {
            let score = 0;
            let hasRelevantCriteria = false;
            
            // Lấy rating từ collection ratings
            const ratingData = await ratingService.getNovelRating(novel.novel_id);
            
            // Điểm title tương đồng (trọng số cao nhất)
            const titleSimilarity = calculateTitleSimilarity(currentNovelTitle, novel.title);
            if (titleSimilarity > 0.3) { // Chỉ tính nếu có độ tương đồng đáng kể
              score += titleSimilarity * 10;
              hasRelevantCriteria = true;
            }
            
            // Điểm cùng tác giả
            if (currentNovelAuthor && novel.author === currentNovelAuthor) {
              score += 5;
              hasRelevantCriteria = true;
            }
            
            // Điểm cùng thể loại
            if (currentNovelGenres.length > 0 && novel.genres) {
              const commonGenres = currentNovelGenres.filter(genre => 
                novel.genres!.includes(genre)
              ).length;
              if (commonGenres > 0) {
                score += (commonGenres / currentNovelGenres.length) * 3;
                hasRelevantCriteria = true;
              }
            }
            
            // Nếu không có tiêu chí liên quan nào, ưu tiên rating cao
            if (!hasRelevantCriteria && ratingData.avg_rating > 0) {
              score = ratingData.avg_rating * 2; // Điểm rating cao hơn khi không có tiêu chí khác
            } else if (ratingData.avg_rating > 0) {
              score += (ratingData.avg_rating / 5) * 1; // Điểm bonus rating thấp hơn khi có tiêu chí khác
            }
            
            return { 
              ...novel, 
              avg_rating: ratingData.avg_rating,
              total_ratings: ratingData.total_ratings,
              similarityScore: score, 
              hasRelevantCriteria 
            };
          })
        );

        // 3. Sắp xếp ưu tiên: novels có tiêu chí liên quan trước, sau đó là rating cao
        let sortedNovels = novelsWithScore
          .sort((a, b) => {
            // Ưu tiên novels có tiêu chí liên quan
            if (a.hasRelevantCriteria && !b.hasRelevantCriteria) return -1;
            if (!a.hasRelevantCriteria && b.hasRelevantCriteria) return 1;
            
            // Nếu cùng loại (có hoặc không có tiêu chí liên quan), sắp xếp theo điểm
            return b.similarityScore - a.similarityScore;
          })
          .slice(0, 6);

        // 4. Nếu không đủ novels có tiêu chí liên quan, thêm novels có rating cao
        if (sortedNovels.length < 6) {
          const relevantNovels = sortedNovels.filter(n => n.hasRelevantCriteria);
          const needMore = 6 - sortedNovels.length;
          
          // Lấy thêm novels có rating cao nhất
          const highRatedNovels = novelsWithScore
            .filter(novel => !sortedNovels.find(s => s.novel_id === novel.novel_id))
            .sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0))
            .slice(0, needMore);
            
          sortedNovels = [...sortedNovels, ...highRatedNovels];
        }

        setRelatedNovels(sortedNovels);

      } catch (error) {
        // Error fetching related novels
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedNovels();
  }, [currentNovelId, currentNovelTitle, currentNovelGenres, currentNovelAuthor]);

  if (loading) {
    return (
      <div className={`${className}`}>
        <h3 className="text-xl font-bold text-gray-800 mb-4">📚 Các truyện liên quan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-16 h-20 bg-gray-300 rounded"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded mb-2"></div>
                  <div className="h-3 bg-gray-300 rounded mb-1"></div>
                  <div className="h-3 bg-gray-300 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (relatedNovels.length === 0) {
    return (
      <div className={`${className}`}>
        <h3 className="text-xl font-bold text-gray-800 mb-4">📚 Các truyện liên quan</h3>
        <div className="bg-gray-50 rounded-lg p-6 text-center">
          <div className="text-4xl mb-2">📖</div>
          <p className="text-gray-600">Chưa có truyện liên quan nào</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-800">📚 Các truyện liên quan</h3>
        <p className="text-sm text-gray-500">Có thể bạn sẽ thích</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {relatedNovels.map((novel) => (
          <Link
            key={novel.novel_id}
            href={`/novel/${novel.novel_id}`}
            prefetch={true}
            className="group block bg-white rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition-all duration-200"
          >
            <div className="p-4">
              <div className="flex gap-3">
                {/* Cover Image */}
                <div className="flex-shrink-0">
                  {novel.novel_cover ? (
                    <img
                      src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                      alt={novel.title}
                      className="w-16 h-20 object-cover rounded shadow-sm group-hover:shadow-md transition-shadow"
                    />
                  ) : (
                    <div className="w-16 h-20 bg-gradient-to-br from-gray-200 to-gray-300 rounded flex items-center justify-center">
                      <span className="text-gray-500 text-xs">📖</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors line-clamp-2 mb-1">
                    {novel.title}
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {novel.author}
                  </p>

                  {/* Rating */}
                  {novel.avg_rating && novel.avg_rating > 0 && (
                    <div className="flex items-center gap-1 mb-2">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <svg
                            key={i}
                            className={`w-3 h-3 ${
                              i < Math.floor(novel.avg_rating!)
                                ? 'text-yellow-400'
                                : 'text-gray-300'
                            }`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500">
                        {novel.avg_rating?.toFixed(1) || '0.0'} ({novel.total_ratings || 0})
                      </span>
                    </div>
                  )}

                  {/* Genres */}
                  {novel.genres && novel.genres.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {novel.genres.slice(0, 2).map((genre) => (
                        <span
                          key={genre}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                        >
                          {genre}
                        </span>
                      ))}
                      {novel.genres.length > 2 && (
                        <span className="text-xs text-gray-500">+{novel.genres.length - 2}</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Summary Preview */}
              {novel.summary && (
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {novel.summary}
                  </p>
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {/* View More Link */}
      <div className="mt-6 text-center">
        <Link
          href="/rankings"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg transition-colors text-sm font-medium"
        >
          <span>Xem thêm truyện hay</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
}
