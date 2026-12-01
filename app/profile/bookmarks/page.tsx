'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { authService, Bookmark } from '../../lib/authService';
import { BookOpen, Bookmark as BookmarkIcon, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function BookmarksPage() {
  const { user, loading } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && !loading) {
      loadBookmarks();
    }
  }, [user, loading]);

  const loadBookmarks = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const bookmarksData = await authService.getBookmarks(user.uid);
      setBookmarks(bookmarksData);
    } catch (error) {
      // Error loading bookmarks
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveBookmark = async (novelId: string) => {
    if (!user) return;

    try {
      await authService.removeBookmark(user.uid, novelId);
      setBookmarks(prev => prev.filter(bookmark => bookmark.novelId !== novelId));
    } catch (error) {
      // Error removing bookmark
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return new Date(timestamp.toMillis()).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow">
                <div className="flex gap-4">
                  <div className="w-16 h-24 bg-gray-200 rounded"></div>
                  <div className="flex-1">
                    <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-32"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <BookmarkIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Đăng nhập để xem truyện đã lưu
          </h2>
          <p className="text-gray-600 mb-4">
            Đăng nhập để lưu và quản lý những truyện yêu thích
          </p>
          <Link
            href="/"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Truyện đã lưu</h1>
          <p className="text-gray-600">Danh sách những truyện bạn đã đánh dấu</p>
        </div>

        {bookmarks.length === 0 ? (
          <div className="text-center py-12">
            <BookmarkIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Chưa có truyện nào được lưu
            </h3>
            <p className="text-gray-600 mb-4">
              Đánh dấu những truyện yêu thích để dễ dàng tìm lại
            </p>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Khám phá truyện
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookmarks.map((bookmark) => (
              <div
                key={bookmark.novelId}
                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  {bookmark.novelCover && (
                    <img
                      src={bookmark.novelCover}
                      alt={bookmark.novelTitle}
                      className="w-full h-48 object-cover rounded-lg mb-4"
                    />
                  )}
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                    {bookmark.novelTitle}
                  </h3>
                  
                  <p className="text-sm text-gray-500 mb-4">
                    Đã lưu: {formatDate(bookmark.addedAt)}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <Link
                      href={`/novel/${bookmark.novelId}`}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                      <span>Đọc truyện</span>
                    </Link>
                    
                    <button
                      onClick={() => handleRemoveBookmark(bookmark.novelId)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Xóa khỏi danh sách"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}