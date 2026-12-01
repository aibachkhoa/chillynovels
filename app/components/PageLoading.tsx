'use client';

import { Loader2 } from 'lucide-react';

interface PageLoadingProps {
  message?: string;
}

export default function PageLoading({ message = "Đang tải..." }: PageLoadingProps) {
  return (
    <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="bg-white rounded-xl shadow-lg p-8 flex flex-col items-center gap-4 border border-gray-200">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-gray-700 font-medium">{message}</p>
      </div>
    </div>
  );
}