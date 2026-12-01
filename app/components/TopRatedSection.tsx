'use client';
import { useEffect, useState } from "react";
import { getTopRatedNovels } from "../lib/firestoreService";
import { ratingService } from "../lib/ratingService";
import Link from "next/link";
import { Star, Crown, Award, TrendingUp, Eye, BookOpen } from "lucide-react";
import { CardLoadingSpinner } from "./LoadingSpinner";

export default function TopRatedSection() {
  const [novels, setNovels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingsLoaded, setRatingsLoaded] = useState(false);
  
  useEffect(() => {
    if (novels.length === 0 || ratingsLoaded) return;
    
    const loadRatings = async () => {
      const novelsWithRatings = await Promise.all(
        novels.map(async (novel) => {
          if (novel.rating) return novel;
          
          try {
            const rating = await ratingService.getNovelRating(novel.novel_id);
            return {
              ...novel,
              rating
            };
          } catch (error) {
            return {
              ...novel,
              rating: { avg_rating: 0, total_ratings: 0 }
            };
          }
        })
      );
      
      setNovels(novelsWithRatings);
      setRatingsLoaded(true);
    };
    
    loadRatings();
  }, [novels.length, ratingsLoaded]);

  useEffect(() => {
    setLoading(true);
    getTopRatedNovels(5).then((data) => {
      setNovels(data || []);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  const getRankingColor = (index: number) => {
    switch (index) {
      case 0: return 'from-yellow-400 to-orange-400'; // Gold
      case 1: return 'from-gray-300 to-gray-400';     // Silver
      case 2: return 'from-amber-600 to-amber-700';   // Bronze
      default: return 'from-blue-400 to-blue-500';    // Regular
    }
  };

  const getRankingIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown className="w-5 h-5" />;
      case 1: return <Award className="w-5 h-5" />;
      case 2: return <Star className="w-5 h-5" />;
      default: return <TrendingUp className="w-4 h-4" />;
    }
  };

  return (
    <section className="mb-16">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
              Bảng xếp hạng
            </span>
          </h2>
          <p className="text-gray-600">Những tác phẩm được đánh giá cao nhất</p>
        </div>
        <Link 
          href="/top-rated" 
          className="px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-full hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 font-medium"
        >
          Xem bảng xếp hạng
        </Link>
      </div>

      {/* Rankings List */}
      {loading ? (
        <CardLoadingSpinner />
      ) : (
        <div className="space-y-4">
          {novels.map((novel, idx) => (
          <Link key={novel.novel_id || idx} href={`/novel/${novel.novel_id}`} prefetch={true} className="group block">
            <div className={`bg-white rounded-xl shadow-md border overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 ${idx < 3 ? 'border-yellow-200 bg-gradient-to-r from-yellow-50/50 to-orange-50/50' : 'border-gray-100'}`}>
              <div className="flex items-center p-4">
                {/* Ranking Number */}
                <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${getRankingColor(idx)} text-white flex items-center justify-center font-bold text-lg mr-4 shadow-lg`}>
                  {idx < 3 ? getRankingIcon(idx) : idx + 1}
                </div>

                {/* Cover Image */}
                <div className="w-16 h-20 flex-shrink-0 relative overflow-hidden rounded-lg bg-gradient-to-br from-yellow-50 to-orange-50 mr-4">
                  {novel.novel_cover ? (
                    <img
                      src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                      alt={novel.title}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg></div>';
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Star className="w-6 h-6 text-gray-300" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-lg text-gray-900 line-clamp-1 group-hover:text-yellow-600 transition-colors duration-200 flex-1 mr-4">
                      {novel.title}
                    </h3>
                    {idx < 3 && (
                      <div className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getRankingColor(idx)} shadow-md`}>
                        {idx === 0 ? 'VƯƠNG MIỆN' : idx === 1 ? 'BẠC' : 'ĐỒNG'}
                      </div>
                    )}
                  </div>

                  <p className="text-sm text-gray-600 mb-3 italic">{novel.author}</p>

                  {/* Stats */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* Rating */}
                      {novel.rating && novel.rating.avg_rating > 0 ? (
                        <div className="flex items-center space-x-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-4 h-4 ${i < Math.floor(novel.rating.avg_rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} 
                              />
                            ))}
                          </div>
                          <span className="text-sm font-bold text-yellow-600">
                            {novel.rating.avg_rating.toFixed(1)}
                          </span>
                          {novel.rating.total_ratings > 0 && (
                            <span className="text-xs text-gray-500">
                              ({novel.rating.total_ratings} đánh giá)
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="text-xs text-gray-400">
                          Chưa có đánh giá
                        </div>
                      )}

                      {/* Chapters count */}
                      <div className="flex items-center space-x-1 text-gray-500">
                        <BookOpen className="w-4 h-4" />
                        <span className="text-sm">
                          {novel.sections?.reduce((total: number, section: { chapters?: any[] }) => 
                            total + (section.chapters?.length || 0), 0) || 0} chương
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
        </div>
      )}

      {/* View All Rankings Button */}
      <div className="text-center mt-8">
        <Link 
          href="/rankings" 
          className="inline-flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 font-medium"
        >
          <Crown className="w-5 h-5" />
          <span>Xem toàn bộ bảng xếp hạng</span>
        </Link>
      </div>
    </section>
  );
}