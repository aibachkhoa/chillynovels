import Footer from '../components/Footer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Giới thiệu - ChillyNovels',
  description: 'Tìm hiểu về ChillyNovels - Đọc truyện và chill đê!.',
  keywords: 'giới thiệu ChillyNovels, về chúng tôi, đọc truyện online, nền tảng truyện Việt Nam'
};

export default function AboutPage() {
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Về ChillyNovels
            </h1>
            <p className="text-xl text-gray-600">
              Đọc truyện và chill đê!
            </p>
          </div>

          {/* Main Content */}
          <div className="space-y-8">
            {/* Mission */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="text-4xl">🎯</div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Sứ mệnh của chúng tôi</h2>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    ChillyNovels được thành lập với sứ mệnh mang đến cho độc giả Việt Nam một nền tảng đọc truyện 
                    chất lượng cao, với kho tàng truyện phong phú từ nhiều thể loại khác nhau.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    Chúng tôi không chỉ đơn thuần là một website đọc truyện, mà còn là một cộng đồng nơi những 
                    người yêu thích văn học có thể gặp gỡ, chia sẻ và thảo luận về những tác phẩm yêu thích.
                  </p>
                </div>
              </div>
            </div>

            {/* What We Do */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="text-4xl">📚</div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Chúng tôi làm gì?</h2>
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">🔍 Tuyển chọn nội dung chất lượng</h3>
                      <p className="text-gray-600">
                        Đội ngũ biên tập viên của chúng tôi tỉ mỉ tuyển chọn và biên tập các tác phẩm, 
                        đảm bảo chất lượng nội dung và trải nghiệm đọc tốt nhất cho độc giả.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">✍️ Đánh giá và phân tích</h3>
                      <p className="text-gray-600">
                        Chúng tôi cung cấp những đánh giá chi tiết, phân tích sâu sắc về từng tác phẩm, 
                        giúp độc giả có cái nhìn toàn diện trước khi quyết định đọc.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">🤝 Xây dựng cộng đồng</h3>
                      <p className="text-gray-600">
                        Tạo ra một không gian thảo luận tích cực, nơi độc giả có thể chia sẻ cảm nhận, 
                        đánh giá và gợi ý những tác phẩm hay cho nhau.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Our Values */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="text-4xl">💎</div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Giá trị cốt lõi</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-semibold text-blue-600 mb-2">Chất lượng</h3>
                      <p className="text-gray-600 text-sm">
                        Cam kết mang đến những tác phẩm chất lượng cao với nội dung được biên tập kỹ lưỡng.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-600 mb-2">Đa dạng</h3>
                      <p className="text-gray-600 text-sm">
                        Cung cấp kho tàng truyện phong phú từ nhiều thể loại khác nhau để phục vụ mọi sở thích.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-purple-600 mb-2">Cộng đồng</h3>
                      <p className="text-gray-600 text-sm">
                        Xây dựng một cộng đồng độc giả tích cực, thân thiện và hỗ trợ lẫn nhau.
                      </p>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-orange-600 mb-2">Đổi mới</h3>
                      <p className="text-gray-600 text-sm">
                        Không ngừng cải tiến và phát triển để mang đến trải nghiệm đọc tốt nhất.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Info */}
            <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="text-4xl">📞</div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-4">Liên hệ với chúng tôi</h2>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    Chúng tôi luôn sẵn sàng lắng nghe ý kiến đóng góp từ cộng đồng độc giả. 
                    Hãy liên hệ với chúng tôi nếu bạn có bất kỳ câu hỏi, góp ý hoặc đề xuất nào.
                  </p>
                  <div className="space-y-2 text-gray-600">
                    <p><strong>Email:</strong> contact@aibachkhoa.com</p>
                    <p><strong>Website:</strong> https://chillynovels.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
