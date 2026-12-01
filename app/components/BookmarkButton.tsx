'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { authService } from '../lib/authService';
import { Bookmark, BookmarkCheck } from 'lucide-react';

interface BookmarkButtonProps {
  novelId: string;
  novelTitle: string;
  novelCover?: string;
  className?: string;
}

export default function BookmarkButton({ 
  novelId, 
  novelTitle, 
  novelCover, 
  className = '' 
}: BookmarkButtonProps) {
  const { user } = useAuth();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && novelId) {
      checkBookmarkStatus();
    }
  }, [user, novelId]);

  const checkBookmarkStatus = async () => {
    if (!user) return;
    
    try {
      const bookmarked = await authService.isBookmarked(user.uid, novelId);
      setIsBookmarked(bookmarked);
    } catch (error) {
      // Error checking bookmark status
    }
  };

  const handleBookmark = async () => {
    if (!user || isLoading) return;
    
    setIsLoading(true);
    try {
      if (isBookmarked) {
        await authService.removeBookmark(user.uid, novelId);
        setIsBookmarked(false);
      } else {
        await authService.addBookmark(user.uid, {
          novelId,
          novelTitle,
          novelCover,
        });
        setIsBookmarked(true);
      }
    } catch (error) {
      alert('Không thể cập nhật bookmark. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <button
      onClick={handleBookmark}
      disabled={isLoading}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-lg transition-colors
        ${isBookmarked 
          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {isBookmarked ? (
        <BookmarkCheck className="w-5 h-5" />
      ) : (
        <Bookmark className="w-5 h-5" />
      )}
      <span>
        {isLoading 
          ? 'Đang xử lý...' 
          : isBookmarked 
            ? 'Đã lưu' 
            : 'Lưu truyện'
        }
      </span>
    </button>
  );
}