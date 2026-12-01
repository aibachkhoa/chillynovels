'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { authService } from '../lib/authService';
import StarRating from './StarRating';
import PageLoading from './PageLoading';
import { 
  BookOpen, 
  Bookmark, 
  BookmarkCheck, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Home,
  Minus,
  Plus,
  Moon,
  Sun
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Chapter {
  chapter_id: number;
  chapter_name: string;
  content: Array<{
    type: 'text' | 'image';
    data: string;
  }>;
  notes?: string;
  prevId?: string;
  nextId?: string;
  hash?: string;
}

interface ChapterReaderProps {
  chapter: Chapter;
  novelId: string;
  sectionId: string;
  novelTitle?: string;
}

export default function ChapterReader({ 
  chapter, 
  novelId, 
  sectionId, 
  novelTitle 
}: ChapterReaderProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [scrollPosition, setScrollPosition] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);

  // Load user preferences
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedFontSize = localStorage.getItem('reader-font-size');
      const savedDarkMode = localStorage.getItem('reader-dark-mode');
      
      if (savedFontSize) setFontSize(parseInt(savedFontSize));
      if (savedDarkMode) setIsDarkMode(savedDarkMode === 'true');
    }
  }, []);

  // Save reading progress
  useEffect(() => {
    if (user && chapter) {
      const saveProgress = async () => {
        await authService.saveReadingProgress(user.uid, {
          novelId,
          chapterId: chapter.chapter_id.toString(),
          sectionId,
          chapterName: chapter.chapter_name,
          novelTitle,
          scrollPosition: window.scrollY,
        });
      };

      const timeoutId = setTimeout(saveProgress, 2000);
      return () => clearTimeout(timeoutId);
    }
  }, [user, chapter, novelId, sectionId, novelTitle]);

  // Check bookmark status
  useEffect(() => {
    if (user && novelId) {
      authService.isBookmarked(user.uid, novelId).then(setIsBookmarked);
    }
  }, [user, novelId]);

  // Handle scroll tracking
  useEffect(() => {
    const handleScroll = () => {
      setScrollPosition(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBookmark = async () => {
    if (!user || !novelTitle) return;

    try {
      if (isBookmarked) {
        await authService.removeBookmark(user.uid, novelId);
        setIsBookmarked(false);
      } else {
        await authService.addBookmark(user.uid, {
          novelId,
          novelTitle,
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      // Bookmark error
    }
  };

  const adjustFontSize = (increment: number) => {
    const newSize = Math.max(12, Math.min(24, fontSize + increment));
    setFontSize(newSize);
    if (typeof window !== 'undefined') {
      localStorage.setItem('reader-font-size', newSize.toString());
    }
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    if (typeof window !== 'undefined') {
      localStorage.setItem('reader-dark-mode', newMode.toString());
    }
  };

  const navigateToChapter = (chapterId: string) => {
    setIsNavigating(true);
    const url = `/chapter/${chapterId}?novelId=${novelId}&sectionId=${sectionId}${novelTitle ? `&novelTitle=${encodeURIComponent(novelTitle)}` : ''}`;
    router.push(url);
  };

  const navigateToNovel = () => {
    setIsNavigating(true);
    router.push(`/novel/${novelId}`);
  };

  const navigateHome = () => {
    setIsNavigating(true);
    router.push('/');
  };

  // Backblaze B2 image handling 

  return (
    <div className={`min-h-screen transition-colors duration-200 ${
      isDarkMode 
        ? 'bg-gray-900 text-gray-100' 
        : 'bg-gray-50 text-gray-900'
    }`}>
      {/* Fixed Navigation Bar */}
      <div className={`sticky top-16 z-40 border-b transition-colors duration-200 ${
        isDarkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Left Navigation */}
            <div className="flex items-center gap-2">
              <button 
                onClick={navigateHome}
                disabled={isNavigating}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                } ${isNavigating ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Home className="w-5 h-5" />
              </button>
              
              {novelId && (
                <button
                  onClick={navigateToNovel}
                  disabled={isNavigating}
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode 
                      ? 'hover:bg-gray-700 text-gray-300' 
                      : 'hover:bg-gray-100 text-gray-600'
                  } ${isNavigating ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <BookOpen className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={() => chapter.prevId && navigateToChapter(chapter.prevId)}
                disabled={!chapter.prevId || isNavigating}
                className={`p-2 rounded-lg transition-colors ${
                  chapter.prevId && !isNavigating
                    ? (isDarkMode 
                        ? 'hover:bg-gray-700 text-gray-300' 
                        : 'hover:bg-gray-100 text-gray-600')
                    : 'opacity-50 cursor-not-allowed text-gray-400'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>

            {/* Center Title */}
            <div className="flex-1 text-center">
              <h1 className={`font-semibold text-lg truncate ${
                isDarkMode ? 'text-gray-100' : 'text-gray-900'
              }`}>
                {chapter.chapter_name}
              </h1>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => chapter.nextId && navigateToChapter(chapter.nextId)}
                disabled={!chapter.nextId || isNavigating}
                className={`p-2 rounded-lg transition-colors ${
                  chapter.nextId && !isNavigating
                    ? (isDarkMode 
                        ? 'hover:bg-gray-700 text-gray-300' 
                        : 'hover:bg-gray-100 text-gray-600')
                    : 'opacity-50 cursor-not-allowed text-gray-400'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {user && (
                <button
                  onClick={handleBookmark}
                  className={`p-2 rounded-lg transition-colors ${
                    isDarkMode 
                      ? 'hover:bg-gray-700' 
                      : 'hover:bg-gray-100'
                  } ${
                    isBookmarked 
                      ? 'text-yellow-500' 
                      : (isDarkMode ? 'text-gray-300' : 'text-gray-600')
                  }`}
                >
                  {isBookmarked ? (
                    <BookmarkCheck className="w-5 h-5" />
                  ) : (
                    <Bookmark className="w-5 h-5" />
                  )}
                </button>
              )}

              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-300' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Settings Panel */}
        {showSettings && (
          <div className={`border-t transition-colors duration-200 ${
            isDarkMode 
              ? 'border-gray-700 bg-gray-800' 
              : 'border-gray-200 bg-gray-50'
          }`}>
            <div className="max-w-4xl mx-auto px-4 py-3">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <span className={`text-sm font-medium ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Cỡ chữ:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => adjustFontSize(-2)}
                      className={`p-1 rounded transition-colors ${
                        isDarkMode 
                          ? 'hover:bg-gray-700 text-gray-300' 
                          : 'hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className={`text-sm ${
                      isDarkMode ? 'text-gray-300' : 'text-gray-600'
                    }`}>
                      {fontSize}px
                    </span>
                    <button
                      onClick={() => adjustFontSize(2)}
                      className={`p-1 rounded transition-colors ${
                        isDarkMode 
                          ? 'hover:bg-gray-700 text-gray-300' 
                          : 'hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={toggleDarkMode}
                  className={`flex items-center gap-2 px-3 py-1 rounded-lg transition-colors ${
                    isDarkMode 
                      ? 'hover:bg-gray-700 text-gray-300' 
                      : 'hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {isDarkMode ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}
                  <span className="text-sm">
                    {isDarkMode ? 'Sáng' : 'Tối'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {chapter.notes && (
          <div className={`mb-6 p-4 rounded-lg italic ${
            isDarkMode 
              ? 'bg-gray-800 text-gray-300' 
              : 'bg-blue-50 text-gray-600'
          }`}>
            {chapter.notes}
          </div>
        )}

        <div className={`prose prose-lg max-w-none transition-colors duration-200 ${
          isDarkMode 
            ? 'prose-invert' 
            : ''
        }`}>
          <div 
            className={`p-6 rounded-lg shadow-sm transition-colors duration-200 ${
              isDarkMode 
                ? 'bg-gray-800' 
                : 'bg-white'
            }`}
            style={{ fontSize: `${fontSize}px`, lineHeight: 1.8 }}
          >
            {chapter.content && chapter.content.length > 0 ? (
              chapter.content.map((item, idx) => {
                if (item.type === 'text') {
                  return (
                    <div key={idx} className="mb-6 whitespace-pre-line">
                      {item.data}
                    </div>
                  );
                }
                if (item.type === 'image') {
                  return (
                    <div key={idx} className="mb-6 text-center">
                      <img 
                        src={`/api/image/${encodeURIComponent(item.data)}`} 
                        alt={`Hình ảnh ${idx + 1}`}
                        className="max-w-full h-auto mx-auto rounded-lg shadow-sm"
                        loading="lazy"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                        }}
                      />
                    </div>
                  );
                }
                return null;
              })
            ) : (
              <div className={`text-center py-12 ${
                isDarkMode ? 'text-gray-500' : 'text-gray-400'
              }`}>
                Chưa có nội dung.
              </div>
            )}
          </div>
        </div>

        {/* Rating Section */}
        {user && novelTitle && (
          <div className={`mt-8 p-4 rounded-lg transition-colors duration-200 ${
            isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
          }`}>
            <h3 className={`text-lg font-semibold mb-3 ${
              isDarkMode ? 'text-gray-100' : 'text-gray-900'
            }`}>
              Đánh giá truyện này
            </h3>
            <StarRating 
              novelId={novelId}
              novelTitle={novelTitle}
              size="md"
              className="mb-2"
            />
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => chapter.prevId && navigateToChapter(chapter.prevId)}
            disabled={!chapter.prevId || isNavigating}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              chapter.prevId && !isNavigating
                ? (isDarkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-100' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white')
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Chương trước
          </button>

          {novelId && (
            <button
              onClick={navigateToNovel}
              disabled={isNavigating}
              className={`px-4 py-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'bg-gray-800 hover:bg-gray-700 text-gray-100 border border-gray-600' 
                  : 'bg-white hover:bg-gray-50 text-gray-700 border border-gray-300'
              } ${isNavigating ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              Danh sách chương
            </button>
          )}

          <button
            onClick={() => chapter.nextId && navigateToChapter(chapter.nextId)}
            disabled={!chapter.nextId || isNavigating}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              chapter.nextId && !isNavigating
                ? (isDarkMode 
                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-100' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white')
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            Chương sau
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Loading Overlay */}
      {isNavigating && (
        <PageLoading message="Đang tải chương..." />
      )}
    </div>
  );
}