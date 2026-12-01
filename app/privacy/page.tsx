import Footer from '../components/Footer';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chính sách bảo mật - ChillyNovels',
  description: 'Chính sách bảo mật của ChillyNovels - Tìm hiểu cách chúng tôi thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn.',
  keywords: 'chính sách bảo mật, privacy policy, bảo vệ thông tin, quyền riêng tư'
};

export default function PrivacyPage() {
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">
              Chính sách bảo mật
            </h1>
            <p className="text-xl text-gray-600">
              Cam kết bảo vệ thông tin cá nhân của bạn
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Cập nhật lần cuối: {new Date().toLocaleDateString('vi-VN')}
            </p>
          </div>

          {/* Content */}
          <div className="bg-white rounded-xl p-8 shadow-lg border border-gray-100 space-y-8">
            
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">1. Giới thiệu</h2>
              <p className="text-gray-600 leading-relaxed">
                ChillyNovels ("chúng tôi", "của chúng tôi") cam kết bảo vệ quyền riêng tư và thông tin cá nhân của người dùng. 
                Chính sách bảo mật này giải thích cách chúng tôi thu thập, sử dụng, lưu trữ và bảo vệ thông tin của bạn 
                khi sử dụng website ChillyNovels.com.
              </p>
            </section>

            {/* Information Collection */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">2. Thông tin chúng tôi thu thập</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">2.1 Thông tin cá nhân</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Tên đăng nhập và email khi bạn tạo tài khoản</li>
                    <li>Thông tin hồ sơ cá nhân (nếu bạn cung cấp)</li>
                    <li>Lịch sử đọc và sở thích cá nhân</li>
                    <li>Đánh giá và bình luận của bạn</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-700 mb-2">2.2 Thông tin kỹ thuật</h3>
                  <ul className="list-disc list-inside text-gray-600 space-y-1">
                    <li>Địa chỉ IP và thông tin thiết bị</li>
                    <li>Loại trình duyệt và hệ điều hành</li>
                    <li>Cookies và dữ liệu phiên làm việc</li>
                    <li>Thống kê sử dụng website</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* How We Use Information */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">3. Cách chúng tôi sử dụng thông tin</h2>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Cung cấp và cải thiện dịch vụ của chúng tôi</li>
                <li>Cá nhân hóa trải nghiệm đọc cho bạn</li>
                <li>Gửi thông báo về cập nhật truyện và tính năng mới</li>
                <li>Phân tích và cải thiện hiệu suất website</li>
                <li>Bảo vệ an ninh và ngăn chặn gian lận</li>
                <li>Tuân thủ các yêu cầu pháp lý</li>
              </ul>
            </section>

            {/* Information Sharing */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">4. Chia sẻ thông tin</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Chúng tôi không bán, cho thuê hoặc chia sẻ thông tin cá nhân của bạn với bên thứ ba, 
                trừ trong các trường hợp sau:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Khi có sự đồng ý rõ ràng từ bạn</li>
                <li>Để tuân thủ pháp luật hoặc yêu cầu của cơ quan có thẩm quyền</li>
                <li>Bảo vệ quyền lợi, tài sản và an toàn của chúng tôi và người dùng</li>
                <li>Với các nhà cung cấp dịch vụ đáng tin cậy (dưới các thỏa thuận bảo mật nghiêm ngặt)</li>
              </ul>
            </section>

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">5. Bảo mật dữ liệu</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Chúng tôi áp dụng các biện pháp bảo mật kỹ thuật và tổ chức phù hợp để bảo vệ thông tin của bạn:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Mã hóa dữ liệu trong quá trình truyền tải (HTTPS/SSL)</li>
                <li>Bảo mật cơ sở dữ liệu và máy chủ</li>
                <li>Kiểm soát truy cập nghiêm ngặt</li>
                <li>Sao lưu dữ liệu thường xuyên</li>
                <li>Giám sát và phát hiện xâm nhập</li>
              </ul>
            </section>

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">6. Cookies và công nghệ theo dõi</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Chúng tôi sử dụng cookies và các công nghệ tương tự để:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Ghi nhớ thông tin đăng nhập và tùy chọn của bạn</li>
                <li>Cải thiện hiệu suất và trải nghiệm website</li>
                <li>Phân tích cách sử dụng website</li>
                <li>Cung cấp nội dung và quảng cáo phù hợp</li>
              </ul>
              <p className="text-gray-600 leading-relaxed mt-4">
                Bạn có thể quản lý cookies thông qua cài đặt trình duyệt của mình.
              </p>
            </section>

            {/* User Rights */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">7. Quyền của người dùng</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                Bạn có các quyền sau đối với thông tin cá nhân của mình:
              </p>
              <ul className="list-disc list-inside text-gray-600 space-y-2">
                <li>Truy cập và xem thông tin cá nhân</li>
                <li>Chỉnh sửa hoặc cập nhật thông tin</li>
                <li>Xóa tài khoản và dữ liệu liên quan</li>
                <li>Từ chối nhận email marketing</li>
                <li>Yêu cầu sao chép dữ liệu cá nhân</li>
              </ul>
            </section>

            {/* Data Retention */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">8. Lưu trữ dữ liệu</h2>
              <p className="text-gray-600 leading-relaxed">
                Chúng tôi chỉ lưu trữ thông tin cá nhân của bạn trong thời gian cần thiết để thực hiện các mục đích 
                đã nêu trong chính sách này, hoặc theo yêu cầu của pháp luật. Khi không còn cần thiết, 
                dữ liệu sẽ được xóa một cách an toàn.
              </p>
            </section>

            {/* Third Party Services */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">9. Dịch vụ bên thứ ba</h2>
              <p className="text-gray-600 leading-relaxed">
                Website của chúng tôi có thể chứa liên kết đến các trang web khác. Chúng tôi không chịu trách nhiệm 
                về chính sách bảo mật của các trang web này. Chúng tôi khuyến khích bạn đọc chính sách bảo mật 
                của mỗi trang web mà bạn truy cập.
              </p>
            </section>

            {/* Policy Changes */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">10. Thay đổi chính sách</h2>
              <p className="text-gray-600 leading-relaxed">
                Chúng tôi có thể cập nhật chính sách bảo mật này theo thời gian. Mọi thay đổi quan trọng sẽ được 
                thông báo trước cho người dùng qua email hoặc thông báo trên website. Việc tiếp tục sử dụng 
                dịch vụ sau khi có thay đổi đồng nghĩa với việc bạn chấp nhận chính sách mới.
              </p>
            </section>

            {/* Contact */}
            <section>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">11. Liên hệ</h2>
              <p className="text-gray-600 leading-relaxed">
                Nếu bạn có bất kỳ câu hỏi nào về chính sách bảo mật này hoặc cách chúng tôi xử lý thông tin cá nhân, 
                vui lòng liên hệ với chúng tôi qua:
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-700"><strong>Email:</strong> privacy@chillynovels.com</p>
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
