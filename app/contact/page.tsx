import Footer from '../components/Footer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Liên hệ - ChillyNovels',
  description: 'Liên hệ với ChillyNovels để được hỗ trợ, góp ý hoặc hợp tác. Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ cộng đồng độc giả.',
  keywords: 'liên hệ ChillyNovels, hỗ trợ, góp ý, hợp tác, contact'
};

export default function ContactPage() {
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Liên hệ với chúng tôi
            </h1>
            <p className="text-xl text-gray-600">
              Chúng tôi luôn sẵn sàng lắng nghe và hỗ trợ bạn
            </p>
          </div>

          {/* Contact Methods */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Email */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="text-center">
                <div className="text-5xl mb-4">📧</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Email</h2>
                <p className="text-gray-600 mb-4">
                  Gửi email cho chúng tôi để được hỗ trợ nhanh chóng
                </p>
                <a 
                  href="mailto:contact@aibachkhoa.com"
                  className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  contact@aibachkhoa.com
                </a>
              </div>
            </div>

            {/* Support */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="text-center">
                <div className="text-5xl mb-4">🛠️</div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Hỗ trợ kỹ thuật</h2>
                <p className="text-gray-600 mb-4">
                  Báo cáo lỗi hoặc yêu cầu hỗ trợ kỹ thuật
                </p>
                <a 
                  href="mailto:contact@aibachkhoa.com"
                  className="inline-block px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                >
                  contact@aibachkhoa.com
                </a>
              </div>
            </div>
          </div>

          {/* Contact Reasons */}
          <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 mb-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Bạn có thể liên hệ với chúng tôi về:
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="text-center p-4">
                <div className="text-3xl mb-3">🐛</div>
                <h3 className="font-semibold text-gray-800 mb-2">Báo cáo lỗi</h3>
                <p className="text-sm text-gray-600">
                  Thông báo về các lỗi kỹ thuật, hiển thị hoặc chức năng
                </p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl mb-3">💡</div>
                <h3 className="font-semibold text-gray-800 mb-2">Góp ý cải tiến</h3>
                <p className="text-sm text-gray-600">
                  Chia sẻ ý tưởng để cải thiện trải nghiệm người dùng
                </p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl mb-3">🤝</div>
                <h3 className="font-semibold text-gray-800 mb-2">Hợp tác</h3>
                <p className="text-sm text-gray-600">
                  Đề xuất hợp tác kinh doanh hoặc nội dung
                </p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl mb-3">📚</div>
                <h3 className="font-semibold text-gray-800 mb-2">Đề xuất truyện</h3>
                <p className="text-sm text-gray-600">
                  Gợi ý những tác phẩm hay để bổ sung vào thư viện
                </p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl mb-3">❓</div>
                <h3 className="font-semibold text-gray-800 mb-2">Hỗ trợ sử dụng</h3>
                <p className="text-sm text-gray-600">
                  Hướng dẫn sử dụng các tính năng của website
                </p>
              </div>
              <div className="text-center p-4">
                <div className="text-3xl mb-3">⚖️</div>
                <h3 className="font-semibold text-gray-800 mb-2">Vấn đề pháp lý</h3>
                <p className="text-sm text-gray-600">
                  Báo cáo vi phạm bản quyền hoặc nội dung không phù hợp
                </p>
              </div>
            </div>
          </div>

          {/* Response Time */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <div className="flex items-start gap-4">
              <div className="text-3xl">⏰</div>
              <div>
                <h3 className="text-lg font-semibold text-blue-800 mb-2">Thời gian phản hồi</h3>
                <p className="text-blue-700 text-sm">
                  Chúng tôi cam kết phản hồi mọi email trong vòng 24-48 giờ làm việc. 
                  Đối với các vấn đề khẩn cấp, chúng tôi sẽ ưu tiên xử lý nhanh nhất có thể.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
