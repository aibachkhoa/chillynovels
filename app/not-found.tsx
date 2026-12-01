'use client';

import Link from 'next/link';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center p-8">
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-gray-300 mb-4">404</h1>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Không tìm thấy trang</h2>
          <p className="text-gray-600">
            Trang bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
          </p>
        </div>

        <div className="space-y-4">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 font-medium"
          >
            <Home className="w-5 h-5 mr-2" />
            Về trang chủ
          </Link>
          
          <div className="text-sm text-gray-500">
            hoặc{' '}
            <button 
              onClick={() => window.history.back()}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              quay lại trang trước
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}