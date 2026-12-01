import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="w-full bg-gray-100 py-8 text-gray-500 text-sm border-t border-gray-200 mt-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src="/favicon.png" alt="ChillyNovels Icon" className="w-8 h-8" />
              <span className="text-lg font-bold text-gray-700">ChillyNovels</span>
            </div>
            <p className="text-gray-600 text-sm">
              Đọc truyện và chill đê!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Liên kết nhanh</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="hover:text-blue-600 transition-colors">Trang chủ</Link></li>
              <li><Link href="/recent" className="hover:text-blue-600 transition-colors">Truyện mới</Link></li>
              <li><Link href="/top-rated" className="hover:text-blue-600 transition-colors">Đánh giá cao</Link></li>
              <li><Link href="/rankings" className="hover:text-blue-600 transition-colors">Bảng xếp hạng</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Hỗ trợ</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="hover:text-blue-600 transition-colors">Giới thiệu</Link></li>
              <li><Link href="/contact" className="hover:text-blue-600 transition-colors">Liên hệ</Link></li>
              <li><a href="mailto:contact@aibachkhoa.com" className="hover:text-blue-600 transition-colors">Hỗ trợ kỹ thuật</a></li>
              <li><a href="mailto:contact@aibachkhoa.com" className="hover:text-blue-600 transition-colors">Quảng cáo</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold text-gray-700 mb-3">Pháp lý</h3>
            <ul className="space-y-2">
              <li><Link href="/terms" className="hover:text-blue-600 transition-colors">Điều khoản sử dụng</Link></li>
              <li><Link href="/privacy" className="hover:text-blue-600 transition-colors">Chính sách bảo mật</Link></li>
              <li><a href="mailto:contact@aibachkhoa.com" className="hover:text-blue-600 transition-colors">Báo cáo vi phạm</a></li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-300 pt-6">
          {/* Copyright */}
          <div className="text-center mb-4">
            <span>© {new Date().getFullYear()} ChillyNovels. All rights reserved.</span>
          </div>

          {/* Disclaimer */}
          <div className="max-w-4xl mx-auto text-xs text-gray-400 text-center">
            <p className="mb-2">
              <strong>Miễn trừ trách nhiệm:</strong> ChillyNovels là nền tảng chia sẻ và thảo luận về truyện. 
              Chúng tôi cung cấp các đánh giá, phân tích và bình luận có giá trị về các tác phẩm.
            </p>
            <p>
              Nếu bạn là chủ sở hữu bản quyền và phát hiện nội dung vi phạm, vui lòng 
              <a href="mailto:contact@aibachkhoa.com" className="text-blue-500 hover:underline ml-1">liên hệ với chúng tôi</a> để xử lý kịp thời.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
