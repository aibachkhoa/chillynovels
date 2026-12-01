'use client';

import { useEffect, useState } from 'react';
import { getTopRatedNovels } from '../lib/firestoreService';
import Link from 'next/link';
import { Trophy, Medal, Award, Star, Crown, TrendingUp, ArrowLeft, Search, Eye, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

const NOVELS_PER_PAGE = 20;

interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
}

type RankingType = 'overall' | 'monthly' | 'weekly' | 'daily';

export default function RankingsPage() {
  const [allNovels, setAllNovels] = useState<Novel[]>([]);
  const [displayedNovels, setDisplayedNovels] = useState<Novel[]>([]);
  const [filteredNovels, setFilteredNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);

  // Function to truncate title safely
  const truncateTitle = (title: string, maxLength: number = 50) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRanking, setActiveRanking] = useState<RankingType>('overall');
  const [currentPage, setCurrentPage] = useState(1);

  const rankingTypes = [
    { key: 'overall' as RankingType, label: 'Tổng thể', icon: Trophy, color: 'from-purple-500 to-pink-500' },
    { key: 'monthly' as RankingType, label: 'Tháng này', icon: Medal, color: 'from-blue-500 to-cyan-500' },
    { key: 'weekly' as RankingType, label: 'Tuần này', icon: Award, color: 'from-green-500 to-emerald-500' },
    { key: 'daily' as RankingType, label: 'Hôm nay', icon: Calendar, color: 'from-orange-500 to-yellow-500' },
  ];

  useEffect(() => {
    setLoading(true);
    getTopRatedNovels(100).then((data) => {
      const novelsData = data || [];
      // Shuffle novels based on ranking type for demo
      // Map FirestoreNovel[] to Novel[] to fix type error
      const mappedNovels: Novel[] = novelsData.map((novel: any) => ({
        id: novel.novel_id, // Use novel_id from Firestore
        title: novel.title,
        author: novel.author,
        summary: novel.summary || '',
        cover: novel.novel_cover ?? null, // Use novel_cover from Firestore
      }));
      // Shuffle novels based on ranking type for demo
      const shuffled = [...mappedNovels].sort(() => Math.random() - 0.5);
      setAllNovels(shuffled);
      setFilteredNovels(shuffled);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, [activeRanking]);

  useEffect(() => {
    const startIndex = (currentPage - 1) * NOVELS_PER_PAGE;
    const endIndex = startIndex + NOVELS_PER_PAGE;
    setDisplayedNovels(filteredNovels.slice(startIndex, endIndex));
  }, [filteredNovels, currentPage]);

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = allNovels.filter((novel: Novel) =>
        novel.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        novel.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredNovels(filtered);
    } else {
      setFilteredNovels(allNovels);
    }
    setCurrentPage(1);
  }, [searchTerm, allNovels]);

  const totalPages = Math.ceil(filteredNovels.length / NOVELS_PER_PAGE);

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getPaginationRange = () => {
    const delta = 2;
    const range = [];
    const rangeWithDots = [];

    for (let i = Math.max(2, currentPage - delta); i <= Math.min(totalPages - 1, currentPage + delta); i++) {
      range.push(i);
    }

    if (currentPage - delta > 2) {
      rangeWithDots.push(1, '...');
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (currentPage + delta < totalPages - 1) {
      rangeWithDots.push('...', totalPages);
    } else {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots.filter((item, index, arr) => arr.indexOf(item) === index);
  };

  const getRankingColor = (index: number) => {
    switch (index) {
      case 0: return 'from-yellow-400 via-yellow-500 to-orange-500'; // Gold
      case 1: return 'from-gray-300 via-gray-400 to-gray-500';       // Silver
      case 2: return 'from-amber-600 via-amber-700 to-amber-800';    // Bronze
      default: return 'from-slate-400 to-slate-500';                 // Regular
    }
  };

  const getRankingIcon = (index: number) => {
    switch (index) {
      case 0: return <Crown className="w-6 h-6" />;
      case 1: return <Medal className="w-5 h-5" />;
      case 2: return <Award className="w-5 h-5" />;
      default: return null;
    }
  };

  const generateStats = (rankingType: RankingType) => {
    const base = Math.random() * 50000 + 10000;
    switch (rankingType) {
      case 'daily': return Math.floor(base * 0.1);
      case 'weekly': return Math.floor(base * 0.3);
      case 'monthly': return Math.floor(base * 0.7);
      default: return Math.floor(base);
    }
  };

  const generateRating = () => (Math.random() * 1.5 + 3.5).toFixed(1); // 3.5 - 5.0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link 
                href="/" 
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    Bảng xếp hạng
                  </span>
                </h1>
                <p className="text-gray-600 mt-1">Những truyện được đọc nhiều nhất</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Ranking Type Tabs */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {rankingTypes.map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => setActiveRanking(key)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-full font-semibold transition-all duration-300 ${
                  activeRanking === key
                    ? `bg-gradient-to-r ${color} text-white shadow-lg transform scale-105`
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow-sm border border-gray-200'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm trong bảng xếp hạng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Trang <span className="font-semibold text-gray-900">{currentPage}</span> / <span className="font-semibold">{totalPages}</span>
              {' '}(<span className="font-semibold text-gray-900">{filteredNovels.length}</span> truyện
              <span className="text-purple-600 font-medium ml-1">
                {rankingTypes.find(r => r.key === activeRanking)?.label})
              </span>
              {searchTerm && (
                <span> cho từ khóa "<span className="font-semibold">{searchTerm}</span>"</span>
              )}
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-purple-600 hover:text-purple-800 text-sm font-medium"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden animate-pulse">
                <div className="flex items-center p-6">
                  <div className="w-14 h-14 rounded-full bg-gray-200 mr-4"></div>
                  <div className="w-20 h-28 bg-gray-200 rounded mr-4"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayedNovels.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'Không tìm thấy truyện' : 'Chưa có bảng xếp hạng'}
            </h3>
            <p className="text-gray-500">
              {searchTerm 
                ? 'Thử tìm kiếm với từ khóa khác' 
                : 'Bảng xếp hạng sẽ xuất hiện khi có đủ dữ liệu'
              }
            </p>
          </div>
        ) : (
          /* Rankings List */
          <div className="space-y-4">
            {displayedNovels.map((novel, idx) => {
              const globalIdx = (currentPage - 1) * NOVELS_PER_PAGE + idx;
              const rating = generateRating();
              const views = generateStats(activeRanking);
              const rankIcon = getRankingIcon(idx);
              
              return (
                <Link key={novel.id} href={`/novel/${novel.id}`} className="group block">
                  <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex items-center p-6">
                      {/* Ranking Number */}
                      <div className={`w-14 h-14 rounded-full bg-gradient-to-r ${getRankingColor(globalIdx)} text-white flex items-center justify-center font-bold text-lg mr-4 shadow-lg flex-shrink-0 relative overflow-hidden`}>
                        {getRankingIcon(globalIdx) || (globalIdx + 1)}
                        {globalIdx < 3 && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                        )}
                      </div>

                      {/* Cover Image */}
                      <div className="w-20 h-28 flex-shrink-0 relative overflow-hidden bg-gradient-to-br from-purple-50 to-pink-50 rounded mr-4 shadow-sm">
                        {novel.cover ? (
                          <img
                            src={`/api/image/${encodeURIComponent(novel.cover)}`}
                            alt={novel.title}
                            className="w-full h-full object-cover object-center"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const nextSibling = target.nextElementSibling as HTMLElement;
                              if (nextSibling) {
                                nextSibling.classList.remove('hidden');
                              }
                            }}
                          />
                        ) : null}
                        <div className={`w-full h-full flex items-center justify-center ${novel.cover ? 'hidden' : ''}`}>
                          <Trophy className="w-8 h-8 text-gray-300" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 min-w-0 mr-4">
                            <h3 
                              className="font-bold text-xl text-gray-900 group-hover:text-purple-600 transition-colors duration-200 mb-1"
                              title={novel.title}
                            >
                              {truncateTitle(novel.title, 50)}
                            </h3>
                            <p className="text-sm text-gray-500 italic mb-2">{novel.author}</p>
                            <p className="text-sm text-gray-600 line-clamp-2">{novel.summary}</p>
                          </div>
                          
                          {/* Stats */}
                          <div className="flex flex-col items-end space-y-3 flex-shrink-0">
                            <div className={`px-4 py-1.5 rounded-full text-sm font-bold text-white bg-gradient-to-r ${getRankingColor(globalIdx)} shadow-md flex items-center space-x-1`}>
                              {getRankingIcon(globalIdx) && <span className="mr-1">{getRankingIcon(globalIdx)}</span>}
                              <span>#{globalIdx + 1}</span>
                            </div>
                            <div className="text-right space-y-1">
                              <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Eye className="w-3 h-3" />
                                  <span className="font-medium">{views.toLocaleString()}</span>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2 text-xs text-gray-500">
                                <div className="flex items-center space-x-1">
                                  <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                  <span className="font-medium">{rating}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Rating and Progress */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-1">
                            {Array.from({ length: 5 }).map((_, starIdx) => (
                              <Star 
                                key={starIdx}
                                className={`w-4 h-4 ${
                                  starIdx < Math.floor(parseFloat(rating)) 
                                    ? 'text-yellow-500 fill-current' 
                                    : 'text-gray-300'
                                }`}
                              />
                            ))}
                            <span className="text-xs text-gray-600 ml-2">
                              ({Math.floor(Math.random() * 300 + 50)} votes)
                            </span>
                          </div>
                          
                          {/* Ranking Trend */}
                          <div className="flex items-center space-x-1 text-xs">
                            {Math.random() > 0.5 ? (
                              <>
                                <TrendingUp className="w-3 h-3 text-green-500" />
                                <span className="text-green-600 font-medium">+{Math.floor(Math.random() * 5 + 1)}</span>
                              </>
                            ) : (
                              <>
                                <TrendingUp className="w-3 h-3 text-red-500 transform rotate-180" />
                                <span className="text-red-600 font-medium">-{Math.floor(Math.random() * 3 + 1)}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Ranking Progress Bar */}
                    <div className="px-6 pb-4">
                      <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${getRankingColor(globalIdx)} transition-all duration-300`}
                          style={{ width: `${Math.max(100 - globalIdx * 5, 20)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center mt-12 space-x-2">
            {/* Previous Button */}
            <button
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage === 1}
              className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentPage === 1
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Trước
            </button>

            {/* Page Numbers */}
            <div className="flex items-center space-x-1">
              {getPaginationRange().map((page, index) => (
                <button
                  key={index}
                  onClick={() => typeof page === 'number' ? goToPage(page) : null}
                  disabled={typeof page === 'string'}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    page === currentPage
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                      : typeof page === 'string'
                      ? 'text-gray-400 cursor-default'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                currentPage === totalPages
                  ? 'text-gray-400 cursor-not-allowed'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              Sau
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
}