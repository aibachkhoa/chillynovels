'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '../lib/AuthContext';
import { authService, ReadingProgress } from '../lib/authService';
import { BookOpen, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface ContinueReadingButtonProps {
  novelId: string;
  className?: string;
}

export default function ContinueReadingButton({ 
  novelId, 
  className = '' 
}: ContinueReadingButtonProps) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<ReadingProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && novelId) {
      loadProgress();
    }
  }, [user, novelId]);

  const loadProgress = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const progressData = await authService.getReadingProgress(user.uid, novelId);
      setProgress(progressData);
    } catch (error) {
      // Error loading progress
    } finally {
      setIsLoading(false);
    }
  };

  if (!user || isLoading) {
    return null;
  }

  if (!progress) {
    return null;
  }

  return (
    <Link
      href={`/chapter/${progress.chapterId}?novelId=${novelId}&sectionId=${progress.sectionId}&novelTitle=${encodeURIComponent(progress.novelTitle || '')}`}
      className={`
        flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-lg 
        hover:bg-green-600 transition-colors
        ${className}
      `}
    >
      <BookOpen className="w-5 h-5" />
      <div className="flex flex-col items-start">
        <span className="text-sm font-medium">Tiếp tục đọc</span>
        <span className="text-xs opacity-90">
          {progress.chapterName || `Chương ${progress.chapterId}`}
        </span>
      </div>
      <ArrowRight className="w-4 h-4" />
    </Link>
  );
}