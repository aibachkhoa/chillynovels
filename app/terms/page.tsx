import Footer from '../components/Footer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Điều khoản sử dụng - ChillyNovels',
  description: 'Điều khoản và điều kiện sử dụng dịch vụ ChillyNovels. Tìm hiểu về quyền và nghĩa vụ khi sử dụng nền tảng đọc truyện của chúng tôi.',
  keywords: 'điều khoản sử dụng, terms of service, quy định, điều kiện sử dụng'
};

export default function TermsPage() {
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Điều khoản sử dụng
            </h1>
            <p className="text-xl text-gray-600">
              Quy định và điều kiện sử dụng dịch vụ ChillyNovels
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Cập nhật lần cuối: {new Date().toLocaleDateString('vi-VN')}
            </p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 space-y-8">
            
            {/* Acceptance */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">1. Chấp nhận điều khoản</h2>
              <p className="text-gray-600 leading-relaxed">
                Bằng việc truy cập và sử dụng website ChillyNovels.com ("Dịch vụ"), bạn đồng ý tuân thủ và bị ràng buộc 
                bởi các điều khoản và điều kiện này ("Điều khoản"). Nếu bạn không đồng ý với bất kỳ phần nào của các 
                điều khoản này, bạn không được phép sử dụng Dịch vụ của chúng tôi.
              </p>
            </section>

            {/* Service Description */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">2. Mô tả dịch vụ</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                ChillyNovels là nền tảng đọc truyện trực tuyến cung cấp:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Kho tàng truyện từ nhiều thể loại khác nhau</li>
                <li>Đánh giá và phân tích chi tiết về các tác phẩm</li>
                <li>Hệ thống bình luận và thảo luận</li>
                <li>Tính năng đánh giá và theo dõi tiến độ đọc</li>
                <li>Cộng đồng độc giả tương tác</li>
              </ul>
            </section>

            {/* User Accounts */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">3. Tài khoản người dùng</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">3.1 Đăng ký tài khoản</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Bạn phải cung cấp thông tin chính xác và đầy đủ</li>
                    <li>Bạn chịu trách nhiệm bảo mật thông tin đăng nhập</li>
                    <li>Mỗi người chỉ được tạo một tài khoản</li>
                    <li>Bạn phải từ 13 tuổi trở lên để đăng ký</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">3.2 Trách nhiệm tài khoản</h3>
                  <p className="text-gray-600">
                    Bạn chịu trách nhiệm về tất cả hoạt động diễn ra dưới tài khoản của mình và phải thông báo 
                    ngay cho chúng tôi nếu phát hiện việc sử dụng trái phép.
                  </p>
                </div>
              </div>
            </section>

            {/* User Conduct */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">4. Quy tắc ứng xử</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Khi sử dụng Dịch vụ, bạn đồng ý KHÔNG:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Đăng tải nội dung vi phạm pháp luật, có hại, đe dọa, lạm dụng, quấy rối, phỉ báng</li>
                <li>Xâm phạm quyền sở hữu trí tuệ của người khác</li>
                <li>Spam, gửi email rác hoặc nội dung quảng cáo không mong muốn</li>
                <li>Sử dụng bot, script hoặc phương tiện tự động để truy cập Dịch vụ</li>
                <li>Cố gắng hack, phá hoại hoặc làm gián đoạn Dịch vụ</li>
                <li>Thu thập thông tin cá nhân của người dùng khác</li>
                <li>Tạo tài khoản giả mạo hoặc đăng nhập bằng thông tin sai</li>
              </ul>
            </section>

            {/* Content Policy */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">5. Chính sách nội dung</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">5.1 Nội dung của ChillyNovels</h3>
                  <p className="text-gray-600">
                    Tất cả nội dung trên ChillyNovels, bao gồm văn bản, hình ảnh, đánh giá và phân tích, 
                    được bảo vệ bởi luật bản quyền và là tài sản của ChillyNovels hoặc các bên cấp phép.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">5.2 Nội dung người dùng</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Bạn giữ quyền sở hữu nội dung mình tạo ra</li>
                    <li>Bạn cấp cho chúng tôi quyền sử dụng, hiển thị và phân phối nội dung đó</li>
                    <li>Bạn chịu trách nhiệm về tính chính xác và hợp pháp của nội dung</li>
                    <li>Chúng tôi có quyền xóa nội dung vi phạm quy định</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">6. Sở hữu trí tuệ</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                ChillyNovels tôn trọng quyền sở hữu trí tuệ và yêu cầu người dùng cũng làm như vậy. 
                Chúng tôi sẽ xử lý các khiếu nại về vi phạm bản quyền theo quy định pháp luật.
              </p>
              <p className="text-gray-600 leading-relaxed">
                Nếu bạn tin rằng nội dung trên website vi phạm bản quyền của bạn, vui lòng liên hệ với chúng tôi 
                qua email: contact@aibachkhoa.com với thông tin chi tiết về vi phạm.
              </p>
            </section>

            {/* Privacy */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">7. Quyền riêng tư</h2>
              <p className="text-gray-600 leading-relaxed">
                Việc thu thập và sử dụng thông tin cá nhân của bạn được điều chỉnh bởi 
                <a href="/privacy" className="text-blue-600 hover:text-blue-800 underline ml-1">
                  Chính sách Bảo mật
                </a> của chúng tôi, là một phần không tách rời của Điều khoản này.
              </p>
            </section>

            {/* Disclaimers */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">8. Từ chối trách nhiệm</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">8.1 Dịch vụ "như hiện tại"</h3>
                  <p className="text-gray-600">
                    Dịch vụ được cung cấp "như hiện tại" và "như có sẵn" mà không có bất kỳ bảo đảm nào, 
                    rõ ràng hay ngụ ý.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">8.2 Tính khả dụng</h3>
                  <p className="text-gray-600">
                    Chúng tôi không đảm bảo Dịch vụ sẽ luôn khả dụng, không bị gián đoạn, kịp thời, 
                    an toàn hoặc không có lỗi.
                  </p>
                </div>
              </div>
            </section>

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">9. Giới hạn trách nhiệm</h2>
              <p className="text-gray-600 leading-relaxed">
                Trong phạm vi tối đa được pháp luật cho phép, ChillyNovels sẽ không chịu trách nhiệm về bất kỳ 
                thiệt hại trực tiếp, gián tiếp, ngẫu nhiên, đặc biệt hoặc hậu quả nào phát sinh từ việc sử dụng 
                hoặc không thể sử dụng Dịch vụ.
              </p>
            </section>

            {/* Termination */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">10. Chấm dứt</h2>
              <div className="space-y-4">
                <p className="text-gray-600 leading-relaxed">
                  Chúng tôi có quyền chấm dứt hoặc đình chỉ tài khoản của bạn ngay lập tức, mà không cần thông báo trước, 
                  nếu bạn vi phạm các Điều khoản này.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Bạn có thể chấm dứt tài khoản bất cứ lúc nào bằng cách liên hệ với chúng tôi hoặc xóa tài khoản 
                  thông qua cài đặt tài khoản.
                </p>
              </div>
            </section>

            {/* Changes to Terms */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">11. Thay đổi điều khoản</h2>
              <p className="text-gray-600 leading-relaxed">
                Chúng tôi có quyền sửa đổi các Điều khoản này bất cứ lúc nào. Các thay đổi quan trọng sẽ được thông báo 
                trước ít nhất 30 ngày. Việc tiếp tục sử dụng Dịch vụ sau khi có thay đổi đồng nghĩa với việc bạn 
                chấp nhận các điều khoản mới.
              </p>
            </section>

            {/* Governing Law */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">12. Luật áp dụng</h2>
              <p className="text-gray-600 leading-relaxed">
                Các Điều khoản này được điều chỉnh bởi pháp luật Việt Nam. Mọi tranh chấp phát sinh sẽ được giải quyết 
                tại các tòa án có thẩm quyền tại Việt Nam.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">13. Liên hệ</h2>
              <p className="text-gray-600 leading-relaxed">
                Nếu bạn có bất kỳ câu hỏi nào về các Điều khoản này, vui lòng liên hệ với chúng tôi:
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700"><strong>Email:</strong> legal@chillynovels.com</p>
                <p className="text-gray-700"><strong>Website:</strong> https://chillynovels.com/contact</p>
              </div>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
