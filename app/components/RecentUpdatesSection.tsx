'use client';
import { useEffect, useState } from "react";
import { getRecentNovels } from "../lib/firestoreService";
import Link from "next/link";
import { Clock, BookOpen, Flame, TrendingUp } from "lucide-react";
import { CardLoadingSpinner } from "./LoadingSpinner";

export default function RecentUpdatesSection() {
  const [novels, setNovels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getRecentNovels(6).then((data) => {
      setNovels(data || []);
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });
  }, []);

  return (
    <section className="mb-16">
      {/* Section Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            <span className="bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              Mới cập nhật
            </span>
          </h2>
          <p className="text-gray-600">Những chapter mới nhất vừa được đăng tải</p>
        </div>
        <Link 
          href="/recent" 
          className="px-6 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-full hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5 font-medium"
        >
          Xem tất cả
        </Link>
      </div>

      {/* Updates Grid */}
      {loading ? (
        <CardLoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {novels.map((novel, idx) => (
          <Link key={novel.novel_id || idx} href={`/novel/${novel.novel_id}`} prefetch={true} className="group">
            <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="flex">
                {/* Cover Image */}
                <div className="w-20 h-28 flex-shrink-0 relative overflow-hidden bg-gradient-to-br from-green-50 to-blue-50">
                  {novel.novel_cover ? (
                    <img
                      src={`/api/image/${encodeURIComponent(novel.novel_cover)}`}
                      alt={novel.title}
                      className="w-full h-full object-cover object-center"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                        const parent = target.parentElement;
                        if (parent) {
                          parent.innerHTML = '<div class="w-full h-full flex items-center justify-center"><svg class="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg></div>';
                        }
                      }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-8 h-8 text-gray-300" />
                    </div>
                  )}
                  {/* Update Badge */}
                  <div className="absolute -top-1 -right-1">
                    <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse"></div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-bold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200 flex-1 mr-2">
                      {novel.title}
                    </h3>
                    <div className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full font-medium whitespace-nowrap">
                      Mới
                    </div>
                  </div>

                  <p className="text-sm text-gray-500 mb-3 italic">{novel.author}</p>

                  {(() => {
                    const latestChapter = novel.sections && novel.sections.length > 0
                      ? (() => {
                          for (let i = novel.sections.length - 1; i >= 0; i--) {
                            const section = novel.sections[i];
                            if (section.chapters && section.chapters.length > 0) {
                              const lastChapter = section.chapters[section.chapters.length - 1];
                              return {
                                chapter: lastChapter,
                                sectionTitle: section.sect_title,
                                chapterIndex: section.chapters.length
                              };
                            }
                          }
                          return null;
                        })()
                      : null;

                    if (latestChapter) {
                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-blue-600 font-medium hover:text-blue-700 cursor-pointer line-clamp-1">
                              {latestChapter.chapter.chapter_name || `Chương ${latestChapter.chapterIndex}`}
                            </span>
                          </div>

                          <div className="flex items-center justify-between text-xs text-gray-500">
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-1">
                                <BookOpen className="w-3 h-3" />
                                <span>
                                  {novel.sections?.reduce((total: number, section: { chapters?: any[] }) => 
                                    total + (section.chapters?.length || 0), 0) || 0} chương
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    
                    return (
                      <div className="space-y-2">
                        <div className="text-xs text-gray-500">
                          {novel.sections?.reduce((total: number, section: { chapters?: any[] }) => 
                            total + (section.chapters?.length || 0), 0) || 0} chương
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          </Link>
        ))}
        </div>
      )}
    </section>
  );
}