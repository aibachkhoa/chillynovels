'use client';

import { useEffect, useState } from 'react';
import { getTopRatedNovels } from '../lib/firestoreService';
import Link from 'next/link';
import { Star, Crown, Award, TrendingUp, ArrowLeft, Search, Eye, ChevronLeft, ChevronRight } from 'lucide-react';

const NOVELS_PER_PAGE = 20;

interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
}

export default function TopRatedPage() {
  const [allNovels, setAllNovels] = useState<Novel[]>([]);
  const [displayedNovels, setDisplayedNovels] = useState<Novel[]>([]);
  const [filteredNovels, setFilteredNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Function to truncate title safely
  const truncateTitle = (title: string, maxLength: number = 55) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };

  useEffect(() => {
    setLoading(true);
    getTopRatedNovels(100).then((data) => {
      const novelsData = (data || []).map((novel: any) => ({
        id: novel.novel_id, // Use novel_id from Firestore
        title: novel.title,
        author: novel.author,
        summary: novel.summary || '',
        cover: novel.novel_cover ?? null, // Use novel_cover from Firestore
      }));
      setAllNovels(novelsData);
      setFilteredNovels(novelsData);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const startIndex = (currentPage - 1) * NOVELS_PER_PAGE;
    const endIndex = startIndex + NOVELS_PER_PAGE;
    setDisplayedNovels(filteredNovels.slice(startIndex, endIndex));
  }, [filteredNovels, currentPage]);

  useEffect(() => {
    if (searchTerm.trim()) {
      const filtered = allNovels.filter(novel =>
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

  const generateRating = () => (Math.random() * 2 + 3).toFixed(1); // 3.0 - 5.0
  const generateViews = () => Math.floor(Math.random() * 100000 + 10000);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-orange-50 to-yellow-50">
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
                  <span className="bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent">
                    Top truyện được yêu thích
                  </span>
                </h1>
                <p className="text-gray-600 mt-1">Những truyện có đánh giá cao nhất</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm kiếm truyện..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 bg-white"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Trang <span className="font-semibold text-gray-900">{currentPage}</span> / <span className="font-semibold">{totalPages}</span>
              {' '}(<span className="font-semibold text-gray-900">{filteredNovels.length}</span> truyện top rated)
              {searchTerm && (
                <span> cho từ khóa "<span className="font-semibold">{searchTerm}</span>"</span>
              )}
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-yellow-600 hover:text-yellow-800 text-sm font-medium"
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
                  <div className="w-12 h-12 rounded-full bg-gray-200 mr-4"></div>
                  <div className="w-20 h-24 bg-gray-200 rounded mr-4"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayedNovels.length === 0 ? (
          <div className="text-center py-16">
            <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'Không tìm thấy truyện' : 'Chưa có truyện nào'}
            </h3>
            <p className="text-gray-500">
              {searchTerm 
                ? 'Thử tìm kiếm với từ khóa khác' 
                : 'Các truyện sẽ xuất hiện ở đây khi có đánh giá'
              }
            </p>
          </div>
        ) : (
          /* Novels Ranking List */
          <div className="space-y-4">
            {displayedNovels.map((novel, idx) => {
              const globalIdx = (currentPage - 1) * NOVELS_PER_PAGE + idx;
              const rating = generateRating();
              const views = generateViews();
              
              return (
                <Link key={novel.id} href={`/novel/${novel.id}`} className="group block">
                  <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                    <div className="flex items-center p-6">
                      {/* Ranking Number */}
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${getRankingColor(globalIdx)} text-white flex items-center justify-center font-bold text-lg mr-4 shadow-lg flex-shrink-0`}>
                        {globalIdx < 3 ? getRankingIcon(globalIdx) : globalIdx + 1}
                      </div>

                      {/* Cover Image */}
                      <div className="w-20 h-24 flex-shrink-0 relative overflow-hidden bg-gradient-to-br from-yellow-50 to-orange-50 rounded mr-4">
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
                          <Star className="w-8 h-8 text-gray-300" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 min-w-0 mr-4">
                            <h3 
                              className="font-bold text-xl text-gray-900 group-hover:text-yellow-600 transition-colors duration-200 mb-1"
                              title={novel.title}
                            >
                              {truncateTitle(novel.title, 55)}
                            </h3>
                            <p className="text-sm text-gray-500 italic mb-2">{novel.author}</p>
                            <p className="text-sm text-gray-600 line-clamp-2">{novel.summary}</p>
                          </div>
                          
                          {/* Stats */}
                          <div className="flex flex-col items-end space-y-2 flex-shrink-0">
                            <div className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${getRankingColor(globalIdx)} shadow-md`}>
                              #{globalIdx + 1}
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-gray-500">
                              <div className="flex items-center space-x-1">
                                <Star className="w-3 h-3 text-yellow-500 fill-current" />
                                <span className="font-medium">{rating}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Eye className="w-3 h-3" />
                                <span>{views.toLocaleString()}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Rating Stars */}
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
                          <span className="text-sm text-gray-600 ml-2">
                            ({Math.floor(Math.random() * 500 + 100)} đánh giá)
                          </span>
                        </div>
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
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white shadow-lg'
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