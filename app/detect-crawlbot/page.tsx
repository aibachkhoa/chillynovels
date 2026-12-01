'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Footer from '../components/Footer';

export default function DetectCrawlBotPage() {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          window.location.href = '/';
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-8 md:p-12 text-center">
          <div className="mb-6">
            <div className="text-6xl mb-4">🛡️</div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Phát hiện hành vi không được phép
            </h1>
            <div className="w-24 h-1 bg-gradient-to-r from-red-500 to-orange-500 mx-auto mb-6"></div>
          </div>

          <div className="space-y-4 mb-8">
            <p className="text-lg text-gray-700">
              Hệ thống đã phát hiện các hành vi sau:
            </p>
            
            <div className="bg-red-50 border-l-4 border-red-500 p-4 text-left rounded">
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-center gap-2">
                  <span className="text-red-500 font-bold">⚠️</span>
                  <span>Mở Developer Tools (F12 hoặc Ctrl+Shift+I)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500 font-bold">⚠️</span>
                  <span>Xem source code của trang web</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500 font-bold">⚠️</span>
                  <span>Hành vi thu thập dữ liệu tự động (Crawler/Bot)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-red-500 font-bold">⚠️</span>
                  <span>Công cụ tự động hóa hoặc trình duyệt headless</span>
                </li>
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
              <p className="text-sm text-gray-700 mb-2">
                <strong className="text-blue-700">Lưu ý:</strong> Nếu bạn là người dùng hợp pháp và vô tình kích hoạt cảnh báo này, 
                vui lòng đóng Developer Tools và quay lại sau.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-100 rounded-lg p-4">
              <p className="text-gray-600 mb-2">
                Bạn sẽ được chuyển về trang chủ sau:
              </p>
              <div className="text-4xl font-bold text-blue-600 mb-4">
                {countdown} giây
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/"
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Về trang chủ ngay
              </Link>
              <button
                onClick={() => window.history.back()}
                className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors"
              >
                Quay lại trang trước
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Hệ thống bảo vệ tự động của ChillyNovels
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
