'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/AuthContext';
import { fetchNovels, searchNovels, deleteNovel as deleteNovelFromFirestore, updateNovelVisibility } from '../../lib/firestoreService';
import { isAdminEmail } from '../../lib/admin';

interface Novel {
  novel_id: string;
  title: string;
  author: string;
  summary?: string;
  novel_cover?: string;
  visible?: boolean;
  status?: string;
  created_at?: string;
  updated_at?: string;
  total_chapters?: number;
  category?: string;
  total_views?: number;
}

export default function AdminNovelsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [allNovels, setAllNovels] = useState<Novel[]>([]);
  const [novels, setNovels] = useState<Novel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [togglingVisible, setTogglingVisible] = useState<string | null>(null);

  // Check if user is admin
  useEffect(() => {
    if (!loading && (!user || !isAdminEmail(user.email))) {
      router.push('/');
      return;
    }
  }, [user, loading, router]);

  // Fetch novels
  useEffect(() => {
    if (user && isAdminEmail(user.email)) {
      if (searchTerm.trim()) {
        fetchNovelsData();
      } else {
        fetchAllNovelsData();
      }
    }
  }, [user, searchTerm]);

  // Update displayed novels when page changes or allNovels changes
  useEffect(() => {
    if (!searchTerm.trim() && allNovels.length > 0) {
      updateDisplayedNovels();
    }
  }, [currentPage, allNovels, searchTerm]);

  const fetchAllNovelsData = async () => {
    try {
      setIsLoading(true);
      
      const data = await fetchNovels(undefined, true);
      
      setAllNovels(data || []);
      setTotalCount(data?.length || 0);
      setTotalPages(Math.ceil((data?.length || 0) / 10));
      setCurrentPage(1);
      
    } catch (error) {
      setAllNovels([]);
      setNovels([]);
    } finally {
      setIsLoading(false);
    }
  };

  const updateDisplayedNovels = () => {
    const startIndex = (currentPage - 1) * 10;
    const endIndex = startIndex + 10;
    const pageNovels = allNovels.slice(startIndex, endIndex);
    
    setNovels(pageNovels);
  };

  const fetchNovelsData = async () => {
    try {
      setIsLoading(true);
      
      const data = await searchNovels(searchTerm.trim(), 100, true);
      setNovels(data || []);
      
      // Reset pagination for search
      setCurrentPage(1);
      setTotalPages(0);
      setTotalCount(0);
    } catch (error) {
      setNovels([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleVisible = async (novel_id: string, currentVisible: boolean) => {
    if (!user || !isAdminEmail(user.email)) return;
    setTogglingVisible(novel_id);
    try {
      await updateNovelVisibility(novel_id, !currentVisible);
      setNovels(prev => prev.map(n => n.novel_id === novel_id ? { ...n, visible: !currentVisible } : n));
      setAllNovels(prev => prev.map(n => n.novel_id === novel_id ? { ...n, visible: !currentVisible } : n));
    } catch (error) {
      alert('Lỗi khi cập nhật hiển thị: ' + (error instanceof Error ? error.message : ''));
    } finally {
      setTogglingVisible(null);
    }
  };

  const deleteNovel = async (novel_id: string) => {
    if (!user || !isAdminEmail(user.email)) {
      alert('Bạn không có quyền xóa truyện.');
      return;
    }
    if (!confirm('Bạn có chắc chắn muốn xóa truyện này? Tất cả sections và chapters sẽ bị xóa vĩnh viễn.')) return;

    try {
      await deleteNovelFromFirestore(novel_id);
      setNovels(prev => prev.filter(novel => novel.novel_id !== novel_id));
      setAllNovels(prev => prev.filter(novel => novel.novel_id !== novel_id));
      setTotalCount(prev => Math.max(0, prev - 1));
      alert('Xóa truyện thành công!');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Có lỗi xảy ra khi xóa truyện';
      alert(message);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    } else {
    }
  };

  const getStatusBadge = (status: string) => {
    const statusMap: { [key: string]: { label: string; className: string } } = {
      ongoing: { label: 'Đang ra', className: 'bg-green-100 text-green-800' },
      completed: { label: 'Hoàn thành', className: 'bg-blue-100 text-blue-800' },
      hiatus: { label: 'Tạm dừng', className: 'bg-yellow-100 text-yellow-800' },
      dropped: { label: 'Đã drop', className: 'bg-red-100 text-red-800' }
    };
    
    const statusInfo = statusMap[status] || { label: status, className: 'bg-gray-100 text-gray-800' };
    
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusInfo.className}`}>
        {statusInfo.label}
      </span>
    );
  };

  if (loading || (!user || !isAdminEmail(user.email))) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Đang kiểm tra quyền truy cập...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Quản lý truyện</h1>
              <p className="text-gray-600">Quản lý và chỉnh sửa thông tin truyện</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => router.push('/admin/novels/new')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Thêm truyện mới
              </button>
              <button
                onClick={() => router.push('/')}
                className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Về trang chủ
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Tìm kiếm theo tên truyện, tác giả..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    setCurrentPage(1);
                    fetchNovelsData();
                  }
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button
              onClick={() => {
                setCurrentPage(1);
                fetchNovelsData();
              }}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              Tìm kiếm
            </button>
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setCurrentPage(1);
                  fetchAllNovelsData();
                }}
                className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors"
              >
                Xóa
              </button>
            )}
          </div>
        </div>

        {/* Novels List */}
        {isLoading ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-lg text-gray-600">Đang tải danh sách truyện...</div>
          </div>
        ) : novels.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <div className="text-lg text-gray-600 mb-4">
              {searchTerm ? `Không tìm thấy truyện nào với từ khóa "${searchTerm}"` : 'Không tìm thấy truyện nào'}
            </div>
            {searchTerm ? (
              <button
                onClick={() => {
                  setSearchTerm('');
                  fetchNovelsData();
                }}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                Xem tất cả truyện
              </button>
            ) : (
              <button
                onClick={() => router.push('/admin/novels/new')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Thêm truyện đầu tiên
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Truyện
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tóm tắt
                    </th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hiển thị
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {novels.map((novel) => (
                    <tr key={novel.novel_id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          {novel.novel_cover && (
                            <img
                              className="h-16 w-12 object-cover rounded flex-shrink-0"
                              src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                              alt={novel.title}
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                            />
                          )}
                          <div className="ml-4 min-w-0 flex-1">
                            <div className="text-sm font-medium text-gray-900 line-clamp-2">
                              {novel.title}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">{novel.author}</div>
                            <div className="text-xs text-gray-400 mt-1">ID: {novel.novel_id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-md">
                        <div className="text-sm text-gray-600 line-clamp-3">
                          {novel.summary}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => toggleVisible(novel.novel_id, novel.visible === true)}
                          disabled={togglingVisible === novel.novel_id}
                          className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 ${
                            novel.visible === true ? 'bg-blue-600' : 'bg-gray-200'
                          }`}
                          title={novel.visible === true ? 'Đang hiển thị - Click để ẩn' : 'Đang ẩn - Click để hiển thị'}
                        >
                          <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition ${
                            novel.visible === true ? 'translate-x-5' : 'translate-x-1'
                          }`} />
                        </button>
                        <span className="ml-2 text-xs text-gray-500">
                          {novel.visible === true ? 'Hiện' : 'Ẩn'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => router.push(`/novel/${novel.novel_id}`)}
                            className="text-blue-600 hover:text-blue-900 p-2 hover:bg-blue-50 rounded"
                            title="Xem truyện"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => router.push(`/admin/novels/${novel.novel_id}/edit`)}
                            className="text-green-600 hover:text-green-900 p-2 hover:bg-green-50 rounded"
                            title="Chỉnh sửa"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => deleteNovel(novel.novel_id)}
                            className="text-red-600 hover:text-red-900 p-2 hover:bg-red-50 rounded"
                            title="Xóa truyện"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!searchTerm && totalPages > 1 && (
          <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
            <div className="flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Hiển thị {((currentPage - 1) * 10) + 1} - {Math.min(currentPage * 10, totalCount)} trong tổng số {totalCount} truyện
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Trước
                </button>
                
                {/* Page numbers */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => goToPage(pageNum)}
                        className={`px-3 py-2 border rounded-lg ${
                          currentPage === pageNum
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Sau
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}