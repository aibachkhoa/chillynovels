'use client';

import { useState, useEffect } from 'react';
import { getNovelDetail } from '../lib/firestoreService';
import { ratingService } from '../lib/ratingService';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Novel } from '../models/novel';
import Footer from './Footer';
import BookmarkButton from './BookmarkButton';
import ContinueReadingButton from './ContinueReadingButton';
import StarRating from './StarRating';
import ReviewsSection from './ReviewsSection';
import CommentSystem from './CommentSystem';
import PageLoading from './PageLoading';
import CopyrightNotice from './CopyrightNotice';
import RelatedNovels from './RelatedNovels';
import NovelDetailSkeleton from './NovelDetailSkeleton';
import AdBanner from './AdBanner';
import AdBannerIframe from './AdBannerIframe';

interface NovelDetailClientProps {
  novelId: string;
}

export default function NovelDetailClient({ novelId }: NovelDetailClientProps) {
  const router = useRouter();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [navigatingToChapter, setNavigatingToChapter] = useState(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);

  // Add Schema.org structured data after novel loads
  useEffect(() => {
    if (!novel) return;

    // Load rating data in parallel for Schema.org
    const loadRatingAndSchema = async () => {
      try {
        const ratingData = await ratingService.getNovelRating(novel.id);
        
        // Create Schema.org structured data
        const bookSchema = {
          "@context": "https://schema.org",
          "@type": "Book",
          "name": novel.title,
          "author": {
            "@type": "Person",
            "name": novel.author
          },
          "description": novel.summary || `Truyện ${novel.title} của tác giả ${novel.author}`,
          "genre": novel.category || '',
          "image": novel.cover || '',
          "aggregateRating": ratingData.avg_rating > 0 ? {
            "@type": "AggregateRating",
            "ratingValue": ratingData.avg_rating,
            "ratingCount": ratingData.total_ratings || 1,
            "bestRating": 5,
            "worstRating": 1
          } : undefined,
          "publisher": {
            "@type": "Organization",
            "name": "ChillyNovels",
            "url": "https://chillynovels.com"
          },
          "url": `https://chillynovels.com/novel/${novelId}`,
          "inLanguage": "vi-VN"
        };

        const reviewSchema = {
          "@context": "https://schema.org",
          "@type": "Review",
          "itemReviewed": {
            "@type": "Book",
            "name": novel.title,
            "author": {
              "@type": "Person", 
              "name": novel.author
            }
          },
          "reviewRating": {
            "@type": "Rating",
            "ratingValue": ratingData.avg_rating > 0 ? ratingData.avg_rating : 4.5,
            "bestRating": 5,
            "worstRating": 1
          },
          "author": {
            "@type": "Organization",
            "name": "ChillyNovels"
          },
          "reviewBody": `Đánh giá chi tiết về truyện ${novel.title}. Tác phẩm có cốt truyện hấp dẫn, nhân vật được xây dựng tốt và phong cách viết lôi cuốn.`,
          "datePublished": new Date().toISOString()
        };

        // Add Schema.org scripts to head
        const bookScript = document.createElement('script');
        bookScript.type = 'application/ld+json';
        bookScript.id = 'book-schema';
        bookScript.textContent = JSON.stringify(bookSchema);
        
        const reviewScript = document.createElement('script');
        reviewScript.type = 'application/ld+json';
        reviewScript.id = 'review-schema';
        reviewScript.textContent = JSON.stringify(reviewSchema);

        // Remove existing schemas if any
        const existingBook = document.getElementById('book-schema');
        const existingReview = document.getElementById('review-schema');
        if (existingBook) existingBook.remove();
        if (existingReview) existingReview.remove();

        // Add new schemas
        document.head.appendChild(bookScript);
        document.head.appendChild(reviewScript);
      } catch (error) {
        // Schema.org is optional, don't block on errors
      }
    };

    loadRatingAndSchema();
  }, [novel, novelId]);

  useEffect(() => {
    // Load data in background, don't block UI
    const fetchNovel = async () => {
      try {
        setError(null);
        // Try cached version first via API (with automatic Redis fallback)
        try {
          const response = await fetch(`/api/novels/${novelId}`);
          if (response.ok) {
            const { novel: cachedData } = await response.json();
            if (cachedData) {
              // Convert FirestoreNovel to Novel interface
              const convertedNovel: Novel = {
                id: cachedData.novel_id,
                title: cachedData.title,
                author: cachedData.author,
                summary: cachedData.summary || '',
                cover: cachedData.novel_cover || null,
                category: cachedData.genres?.[0],
                sections: (cachedData.sections || []).map((section: any) => ({
                  sect_id: section.sect_id,
                  sect_title: section.sect_title,
                  sect_index: section.sect_index,
                  volume_cover: section.volume_cover || null,
                  chapters: (section.chapters || []).map((chapter: any) => ({
                    chapter_id: chapter.chapter_id,
                    chapter_name: chapter.chapter_name,
                    chapter_link: chapter.chapter_link || null,
                    notes: chapter.notes || null,
                    hasNext: chapter.hasNext || false,
                    hash: chapter.hash || null
                  }))
                }))
              };
              setNovel(convertedNovel);
              setLoading(false);
              return;
            }
          }
        } catch (apiError) {
          // Cache API temporarily unavailable, using direct database access
        }

        // Ultimate fallback to direct database method (always works)
        const novelData = await getNovelDetail(novelId);
        if (!novelData) {
          setError('Không tìm thấy truyện.');
          setLoading(false);
          return;
        }
        
        // Convert FirestoreNovel to Novel interface
        const convertedNovel: Novel = {
          id: novelData.novel_id,
          title: novelData.title,
          author: novelData.author,
          summary: novelData.summary || '',
          cover: novelData.novel_cover || null,
          category: novelData.genres?.[0],
          sections: (novelData.sections || []).map((section: any) => ({
            sect_id: section.sect_id,
            sect_title: section.sect_title,
            sect_index: section.sect_index,
            volume_cover: section.volume_cover || null,
            chapters: (section.chapters || []).map((chapter: any) => ({
              chapter_id: chapter.chapter_id,
              chapter_name: chapter.chapter_name,
              chapter_link: chapter.chapter_link || null,
              notes: chapter.notes || null,
              hasNext: chapter.hasNext || false,
              hash: chapter.hash || null
            }))
          }))
        };
        setNovel(convertedNovel);
      } catch (err) {
        setError('Có lỗi xảy ra khi tải thông tin truyện.');
      } finally {
        setLoading(false);
      }
    };

    fetchNovel();
  }, [novelId]);

  const navigateToChapter = (chapterId: number, sectionId: string, novelTitle: string) => {
    setNavigatingToChapter(true);
    const url = `/chapter/${chapterId}?novelId=${novelId}&sectionId=${sectionId}&novelTitle=${encodeURIComponent(novelTitle)}`;
    router.push(url);
  };

  // Show skeleton immediately while loading
  if (loading) {
    return (
      <>
        <NovelDetailSkeleton />
        <Footer />
      </>
    );
  }

  if (error || !novel) {
    return (
      <>
        <div className="max-w-3xl mx-auto p-4">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">😔</div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              {error || 'Không tìm thấy truyện'}
            </h2>
            <p className="text-gray-600 mb-6">
              Truyện này có thể đã bị xóa hoặc không tồn tại.
            </p>
            <Link 
              href="/"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
            >
              ← Về trang chủ
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="max-w-3xl mx-auto p-2 sm:p-4">
        {/* Cover và thông tin tổng quan */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-6 items-center sm:items-start">
          {novel.cover && (
            <img
              src={`/api/image/${encodeURIComponent(novel.cover)}`}
              alt={novel.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-32 h-48 sm:w-40 sm:h-60 object-cover rounded shadow mx-auto"
            />
          )}
          <div className="w-full">
            <div className="flex flex-col items-center sm:items-start gap-2 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-center sm:text-left">{novel.title}</h1>
            </div>
            <div className="text-gray-600 mb-2 text-center sm:text-left">Tác giả: {novel.author}</div>
            
            {/* Rating Section */}
            <div className="mb-4">
              <StarRating 
                novelId={novelId}
                novelTitle={novel.title}
                showStats={true}
                size="md"
                className="justify-center sm:justify-start"
              />
            </div>
            
            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-center sm:items-start">
              <ContinueReadingButton novelId={novelId} />
              <BookmarkButton 
                novelId={novelId} 
                novelTitle={novel.title}
                novelCover={novel.cover || undefined}
              />
            </div>
          </div>
        </div>

        {/* Tóm tắt truyện */}
        <div className="mb-6">
          <h2 className="text-lg sm:text-xl font-semibold mb-2">Tóm tắt truyện</h2>
          <div className="bg-gray-50 p-2 sm:p-4 rounded shadow text-gray-800 text-sm sm:text-base">
            {(() => {
              const summary = novel.summary || 'Không có tóm tắt.';
              const lines = summary.split('\n');
              const shouldTruncate = lines.length > 3;
              
              if (!shouldTruncate || isSummaryExpanded) {
                return (
                  <div className="whitespace-pre-line">
                    {summary}
                    {shouldTruncate && (
                      <button
                        onClick={() => setIsSummaryExpanded(false)}
                        className="block mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                      >
                        ← Thu gọn
                      </button>
                    )}
                  </div>
                );
              }
              
              const truncatedSummary = lines.slice(0, 3).join('\n');
              return (
                <div>
                  <div className="whitespace-pre-line">{truncatedSummary}</div>
                  {lines.length > 3 && <div className="text-gray-500">...</div>}
                  <button
                    onClick={() => setIsSummaryExpanded(true)}
                    className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors flex items-center gap-1"
                  >
                    Đọc tiếp →
                  </button>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Ad Banner */}
        <AdBanner />
        <AdBannerIframe />

        {/* Danh sách section & chapter */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Danh sách chương
                </span>
              </h2>
              <p className="text-gray-600">Chọn chương để bắt đầu đọc</p>
            </div>
            {novel.sections && novel.sections.length > 0 && (
              <div className="text-sm text-gray-500">
                Tổng: {novel.sections.reduce((acc: number, section: any) => acc + (section.chapters?.length || 0), 0)} chương
              </div>
            )}
          </div>

          {!novel.sections || novel.sections.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <div className="text-6xl mb-4">📚</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Chưa có chương nào</h3>
              <p className="text-gray-500">Truyện này đang được cập nhật, hãy quay lại sau nhé!</p>
            </div>
          ) : (
            <div className="space-y-6">
              {novel.sections.map((section: any, sectionIndex: number) => (
                <div key={section.sect_id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  {/* Section Header */}
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200 p-4">
                    <div className="flex items-center gap-4">
                      {section.volume_cover && (
                        <img
                          src={`/api/image/${encodeURIComponent(section.volume_cover)}`}
                          alt={section.sect_title}
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="w-16 h-20 object-cover rounded-lg shadow-md border-2 border-white"
                        />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full">
                            Phần {sectionIndex + 1}
                          </span>
                          <span className="text-xs text-gray-500">
                            {section.chapters?.length || 0} chương
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 mb-1">{section.sect_title}</h3>
                        {section.description && (
                          <p className="text-sm text-gray-600 line-clamp-2">{section.description}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Chapters List */}
                  <div className="p-4">
                    {!section.chapters || section.chapters.length === 0 ? (
                      <div className="text-center py-6 text-gray-500">
                        <p>Phần này chưa có chương nào</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {section.chapters.map((chap: any, chapterIndex: number) => (
                          <button
                            key={chap.chapter_id}
                            onClick={() => navigateToChapter(chap.chapter_id.toString(), section.sect_id, novel.title)}
                            disabled={navigatingToChapter}
                            className="group block w-full text-left"
                          >
                            <div className={`bg-gray-50 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 rounded-lg p-4 transition-all duration-200 hover:shadow-md ${navigatingToChapter ? 'opacity-50 cursor-not-allowed' : ''}`}>
                              <div className="flex items-center justify-between">
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-3 mb-1">
                                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full flex-shrink-0">
                                      Chương {chapterIndex + 1}
                                    </span>
                                    <h4 className="text-base font-semibold text-gray-800 group-hover:text-indigo-700 truncate">
                                      {chap.chapter_name || `Chương ${chapterIndex + 1}`}
                                    </h4>
                                  </div>
                                  {chap.summary && (
                                    <p className="text-sm text-gray-600 ml-0 mt-2 line-clamp-2">
                                      {chap.summary}
                                    </p>
                                  )}
                                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                                    {chap.created_at && (
                                      <span className="flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        {new Date(chap.created_at).toLocaleDateString('vi-VN')}
                                      </span>
                                    )}
                                    {chap.word_count && (
                                      <span className="flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        {chap.word_count.toLocaleString()} từ
                                      </span>
                                    )}
                                  </div>
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 transition-opacity ml-4 flex-shrink-0">
                                  <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </div>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Thông tin chi tiết và phân tích */}
        <div className="mb-6 space-y-4">
          {/* Thông tin tác phẩm */}
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold mb-3 text-gray-800">📚 Thông tin tác phẩm</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="font-medium text-gray-600">Tác giả:</span> <span className="text-gray-800">{novel.author}</span></div>
               {novel.category && (
                 <div><span className="font-medium text-gray-600">Thể loại:</span> <span className="text-gray-800">{novel.category}</span></div>
               )}
              <div><span className="font-medium text-gray-600">Số chương:</span> <span className="text-gray-800">{novel.sections?.reduce((acc: number, section: any) => acc + (section.chapters?.length || 0), 0) || 0} chương</span></div>
              <div><span className="font-medium text-gray-600">Trạng thái:</span> <span className="text-green-600 font-medium">Đang cập nhật</span></div>
            </div>
          </div>
        </div>

        {/* Copyright Notice */}
        <CopyrightNotice 
          novelTitle={novel.title}
          author={novel.author}
          className="mb-6"
        />

        {/* Comment System */}
        <div className="mb-8">
          <CommentSystem novelId={novelId} novelTitle={novel.title} />
        </div>

        {/* Reviews Section */}
        <ReviewsSection 
          novelId={novelId}
          className="mb-8"
        />

        {/* Related Novels */}
        <RelatedNovels
          currentNovelId={novelId}
          currentNovelTitle={novel.title}
          currentNovelGenres={novel.category ? [novel.category] : []}
          currentNovelAuthor={novel.author}
          className="mb-6"
        />
      </div>

      {/* Loading Overlay */}
      {navigatingToChapter && (
        <PageLoading message="Đang tải chương..." />
      )}

      <Footer />
    </>
  );
}