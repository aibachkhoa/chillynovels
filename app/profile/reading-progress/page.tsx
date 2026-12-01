'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/AuthContext';
import { authService, ReadingProgress } from '../../lib/authService';
import { BookOpen, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ReadingProgressPage() {
  const { user, loading } = useAuth();
  const [progress, setProgress] = useState<ReadingProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && !loading) {
      loadProgress();
    }
  }, [user, loading]);

  const loadProgress = async () => {
    if (!user) return;
    
    try {
      setIsLoading(true);
      const progressData = await authService.getAllReadingProgress(user.uid);
      setProgress(progressData);
    } catch (error) {
      // Error loading progress
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return '';
    return new Date(timestamp.toMillis()).toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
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
                <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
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
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Đăng nhập để xem tiến độ đọc
          </h2>
          <p className="text-gray-600 mb-4">
            Đăng nhập để theo dõi tiến độ đọc truyện của bạn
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Tiến độ đọc truyện</h1>
          <p className="text-gray-600">Theo dõi những truyện bạn đang đọc</p>
        </div>

        {progress.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Chưa có tiến độ đọc nào
            </h3>
            <p className="text-gray-600 mb-4">
              Bắt đầu đọc truyện để theo dõi tiến độ của bạn
            </p>
            <Link
              href="/"
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Khám phá truyện
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {progress.map((item, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {item.novelTitle || `Truyện ${item.novelId}`}
                    </h3>
                    <p className="text-gray-600 mb-2">
                      {item.chapterName || `Chương ${item.chapterId}`}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/chapter/${item.chapterId}?novelId=${item.novelId}&sectionId=${item.sectionId}&novelTitle=${encodeURIComponent(item.novelTitle || '')}`}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <span>Tiếp tục đọc</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}