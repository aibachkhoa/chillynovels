import Footer from "./components/Footer";
import NovelsCarousel from "./components/NovelsCarousel";
import PopularNovelsGrid from "./components/PopularNovelsGrid";
import RecentUpdatesSection from "./components/RecentUpdatesSection";
import TopRatedSection from "./components/TopRatedSection";
import AdBanner from "./components/AdBanner";
import AdBannerIframe from "./components/AdBannerIframe";
import { Metadata } from 'next';
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  title: 'ChillyNovels - Đọc truyện và chill đê!',
  description: 'Khám phá kho tàng truyện phong phú tại ChillyNovels với các đánh giá chi tiết, phân tích chuyên sâu và cộng đồng độc giả sôi động. Trải nghiệm đọc truyện tối ưu với giá trị gia tăng cao.',
  keywords: 'đọc truyện online, đánh giá truyện, phân tích văn học, cộng đồng độc giả, truyện hay, tiểu thuyết',
  openGraph: {
    title: 'ChillyNovels - Đọc truyện và chill đê!',
    description: 'Đọc truyện và chill đê!',
    url: 'https://chillynovels.com',
    siteName: 'ChillyNovels',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ChillyNovels - Đọc truyện với đánh giá chuyên sâu',
    description: 'Khám phá kho tàng truyện với các đánh giá và phân tích chi tiết',
  },
  alternates: {
    canonical: 'https://chillynovels.com',
  },
};

export default function Home() {
  return (
    <div className="font-sans min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Main Content */}
      <Analytics />
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Featured Carousel */}
        <section className="mb-16">
          <NovelsCarousel />
        </section>

        {/* Ad Banner */}
        <AdBanner />
        <AdBannerIframe />

        {/* Recent Updates Section */}
        <RecentUpdatesSection />

        {/* Top Rated Section */}
        <TopRatedSection />

        {/* Popular Novels Section */}
        <section className="mb-16">
          <PopularNovelsGrid />
        </section>

        {/* Categories Section */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Thể loại nổi bật</h2>
            <p className="text-gray-600">Khám phá các thể loại truyện đa dạng</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {['Hành động', 'Lãng mạn', 'Kinh dị', 'Hài hước', 'Phiêu lưu', 'Khoa học'].map((category, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border border-gray-100">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg">
                  {category[0]}
                </div>
                <h3 className="font-semibold text-gray-800">{category}</h3>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Section */}
        <section className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Tại sao chọn ChillyNovels?</h2>
            <p className="text-gray-600">Đọc truyện và chill đê!</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl">
                📚
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Nội dung được biên tập</h3>
              <p className="text-gray-600">Mỗi truyện đều có đánh giá, phân tích và bình luận chi tiết từ đội ngũ biên tập</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl">
                🎯
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Gợi ý thông minh</h3>
              <p className="text-gray-600">Hệ thống đánh giá và gợi ý giúp bạn tìm được những tác phẩm phù hợp</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full mx-auto mb-4 flex items-center justify-center text-white text-2xl">
                👥
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Cộng đồng sôi động</h3>
              <p className="text-gray-600">Thảo luận, chia sẻ cảm nhận với cộng đồng độc giả đam mê văn học</p>
            </div>
          </div>
        </section>

        {/* Editorial Value Section */}
        <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-200">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Giá trị biên tập của ChillyNovels</h2>
            <p className="text-gray-600">Chúng tôi không chỉ chia sẻ truyện, mà còn mang đến những phân tích sâu sắc</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="text-3xl mb-3 text-center">✍️</div>
              <h3 className="font-semibold text-gray-800 mb-2 text-center">Đánh giá chi tiết</h3>
              <p className="text-sm text-gray-600 text-center">Phân tích cốt truyện, nhân vật và phong cách viết</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="text-3xl mb-3 text-center">🔍</div>
              <h3 className="font-semibold text-gray-800 mb-2 text-center">Thông tin tác giả</h3>
              <p className="text-sm text-gray-600 text-center">Giới thiệu về tác giả và các tác phẩm khác</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="text-3xl mb-3 text-center">💭</div>
              <h3 className="font-semibold text-gray-800 mb-2 text-center">Bình luận chuyên sâu</h3>
              <p className="text-sm text-gray-600 text-center">Thảo luận về ý nghĩa và thông điệp tác phẩm</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm">
              <div className="text-3xl mb-3 text-center">🎨</div>
              <h3 className="font-semibold text-gray-800 mb-2 text-center">Trải nghiệm tối ưu</h3>
              <p className="text-sm text-gray-600 text-center">Giao diện đẹp, tính năng đọc thông minh</p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}