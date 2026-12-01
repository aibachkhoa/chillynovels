'use client';

import { useEffect, useState } from 'react';
import { getRecentNovels } from '../lib/firestoreService';
import Link from 'next/link';
import { Calendar, Clock, ArrowLeft, Search, Eye } from 'lucide-react';
import Pagination from '../components/Pagination';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { NOVELS_PER_PAGE, scrollToTop } from '../lib/paginationUtils';

interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
}

export default function RecentPage() {
  const [allNovels, setAllNovels] = useState<Novel[]>([]);
  const [displayedNovels, setDisplayedNovels] = useState<Novel[]>([]);
  const [filteredNovels, setFilteredNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);

  // Function to truncate title safely
  const truncateTitle = (title: string, maxLength: number = 60) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch all novels on component mount
  useEffect(() => {
    setLoading(true);
    getRecentNovels(100).then((data) => {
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

  // Update displayed novels when filtered novels or page changes
  useEffect(() => {
    const startIndex = (currentPage - 1) * NOVELS_PER_PAGE;
    const endIndex = startIndex + NOVELS_PER_PAGE;
    setDisplayedNovels(filteredNovels.slice(startIndex, endIndex));
  }, [filteredNovels, currentPage]);

  // Handle search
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
    setCurrentPage(1); // Reset to first page when search changes
  }, [searchTerm, allNovels]);

  const totalPages = Math.ceil(filteredNovels.length / NOVELS_PER_PAGE);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    scrollToTop();
  };

  const generateLastUpdate = () => {
    const days = Math.floor(Math.random() * 7) + 1;
    const hours = Math.floor(Math.random() * 24);
    if (days === 1 && hours < 12) {
      return `${hours} giờ trước`;
    }
    return `${days} ngày trước`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-green-50">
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
                  <span className="bg-gradient-to-r from-blue-600 to-green-600 bg-clip-text text-transparent">
                    Mới cập nhật
                  </span>
                </h1>
                <p className="text-gray-600 mt-1">Những truyện vừa được cập nhật</p>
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
              placeholder="Tìm kiếm truyện mới cập nhật..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mb-8 bg-white rounded-lg p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Trang <span className="font-semibold text-gray-900">{currentPage}</span> / <span className="font-semibold">{totalPages}</span>
              {' '}(<span className="font-semibold text-gray-900">{filteredNovels.length}</span> truyện)
              {searchTerm && (
                <span> cho từ khóa "<span className="font-semibold">{searchTerm}</span>"</span>
              )}
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <LoadingSkeleton type="grid" count={NOVELS_PER_PAGE} />
        ) : displayedNovels.length === 0 ? (
          <div className="text-center py-16">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              {searchTerm ? 'Không tìm thấy truyện' : 'Chưa có cập nhật mới'}
            </h3>
            <p className="text-gray-500">
              {searchTerm 
                ? 'Thử tìm kiếm với từ khóa khác' 
                : 'Các truyện mới cập nhật sẽ xuất hiện ở đây'
              }
            </p>
          </div>
        ) : (
          /* Novels Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedNovels.map((novel) => (
              <Link key={novel.id} href={`/novel/${novel.id}`} className="group">
                <div className="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  {/* Cover Image */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-green-50 h-48">
                    {novel.cover ? (
                      <img
                        src={`/api/image/${encodeURIComponent(novel.cover)}`}
                        alt={novel.title}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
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
                      <Clock className="w-12 h-12 text-gray-300" />
                    </div>
                    
                    {/* Update Badge */}
                    <div className="absolute top-2 right-2">
                      <div className="px-2 py-1 bg-gradient-to-r from-green-500 to-blue-500 text-white text-xs rounded-full shadow-lg">
                        <Calendar className="w-3 h-3 inline mr-1" />
                        {generateLastUpdate()}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <h3 
                      className="font-bold text-lg text-gray-900 group-hover:text-blue-600 transition-colors duration-200 mb-2 min-h-[3rem] flex items-start"
                      title={novel.title}
                    >
                      {truncateTitle(novel.title, 60)}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 italic">{novel.author}</p>
                    <p className="text-sm text-gray-600 line-clamp-3 mb-4">{novel.summary}</p>
                    
                    {/* Stats */}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        <span>{Math.floor(Math.random() * 10000 + 1000).toLocaleString()} lượt xem</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{generateLastUpdate()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            theme="blue"
          />
        )}
      </main>
    </div>
  );
}