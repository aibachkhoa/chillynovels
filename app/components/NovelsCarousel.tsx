'use client';
import { useEffect, useState, useRef } from "react";
import { fetchNovels } from "../lib/firestoreService";
import Link from 'next/link';
import { CardLoadingSpinner } from "./LoadingSpinner";

export default function NovelsCarousel() {
  const [novels, setNovels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const scrollPositionRef = useRef(0);

  // Function to truncate title safely
  const truncateTitle = (title: string, maxLength: number = 30) => {
    if (title.length <= maxLength) return title;
    return title.substring(0, maxLength).trim() + '...';
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    // Chỉ load 10 truyện cho carousel (đủ để scroll)
    fetchNovels(10).then((data) => {
      if (!isMounted) return;
      if (data && data.length > 0) {
        // Shuffle để có sự đa dạng
        const shuffled = data.sort(() => 0.5 - Math.random());
        setNovels(shuffled);
      } else {
        setNovels(data || []);
      }
      setLoading(false);
    }).catch(() => {
      if (isMounted) setLoading(false);
    });
    return () => {
      isMounted = false;
      setNovels([]);
    };
  }, []);

  // Auto-scroll effect
  useEffect(() => {
    if (!scrollContainerRef.current || novels.length === 0) return;

    const container = scrollContainerRef.current;
    const scrollSpeed = 0.5; // pixels per frame
    const scrollInterval = 16; // ~60fps

    const animate = () => {
      if (!container) return;

      scrollPositionRef.current += scrollSpeed;
      
      // Reset scroll position when reaching the end
      const maxScroll = container.scrollWidth - container.clientWidth;
      if (scrollPositionRef.current >= maxScroll) {
        scrollPositionRef.current = 0;
      }

      container.scrollLeft = scrollPositionRef.current;
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    // Start animation
    animationFrameRef.current = requestAnimationFrame(animate);

    // Pause on hover
    const handleMouseEnter = () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    };

    const handleMouseLeave = () => {
      if (!animationFrameRef.current) {
        animationFrameRef.current = requestAnimationFrame(animate);
      }
    };

    container.addEventListener('mouseenter', handleMouseEnter);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      container.removeEventListener('mouseenter', handleMouseEnter);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [novels]);

  if (loading) {
    return (
      <section className="relative w-full mb-12">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Truyện nổi bật
            </span>
          </h2>
          <p className="text-gray-600">Những tác phẩm đặc sắc được lựa chọn</p>
          <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-pink-500 mx-auto mt-4 rounded-full"></div>
        </div>
        <CardLoadingSpinner />
      </section>
    );
  }

  if (novels.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full mb-12">
      {/* Section Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-4">
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Truyện nổi bật
          </span>
        </h2>
        <p className="text-gray-600">Những tác phẩm được khuyên đọc</p>
        <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-blue-500 mx-auto mt-4 rounded-full"></div>
      </div>

      {/* Scrollable Container */}
      <div className="relative w-full overflow-hidden">
        <div
          ref={scrollContainerRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide"
          style={{
            scrollBehavior: 'auto',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {novels.map((novel, idx) => (
            <Link
              key={novel.novel_id || idx}
              href={`/novel/${novel.novel_id}`}
              prefetch={true}
              className="flex-shrink-0 group"
            >
              <div className="w-48 h-64 md:w-56 md:h-72 rounded-2xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-300 shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative">
                {/* Cover Image - Full Coverage */}
                {novel.novel_cover ? (
                  <img
                    src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                    alt={novel.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                )}
                
                {/* Gradient Overlay at Bottom for Text Readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                
                {/* Overlay on hover */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300"></div>
                
                {/* Title and Author - Overlay on Image */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                  <h3 className="font-semibold text-white text-sm sm:text-base md:text-lg mb-1 line-clamp-2 drop-shadow-lg group-hover:text-blue-200 transition-colors">
                    {truncateTitle(novel.title, 30)}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-200 line-clamp-1 drop-shadow">
                    {novel.author || 'Tác giả'}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style jsx>{`
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </section>
  );
}
