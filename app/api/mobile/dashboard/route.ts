import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';
import { formatCoverUrl } from '@/app/lib/mobileUtils';

export async function GET(request: NextRequest) {
  try {
    // Get multiple datasets in parallel for mobile dashboard
    const [popularNovels, topRatedNovels, recentNovels] = await Promise.all([
      cachedFirestoreService.getPopularNovels(10, true),
      cachedFirestoreService.getTopRatedNovels(10, true),
      cachedFirestoreService.getRecentNovels(10, true)
    ]);

    // Format popular novels
    const formattedPopular = (popularNovels || []).slice(0, 8).map(novel => {
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        cover: formatCoverUrl(novel.novel_cover),
        genres: (novel.genres || []).slice(0, 3), // Limit genres for mobile
        totalChapters,
        hasChapters: totalChapters > 0
      };
    });

    // Format top rated novels with ranking
    const formattedTopRated = (topRatedNovels || []).slice(0, 5).map((novel, index) => {
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        cover: formatCoverUrl(novel.novel_cover),
        ranking: index + 1,
        rankingBadge: {
          position: index + 1,
          color: index < 3 ? 'gold' : 'silver',
          icon: index === 0 ? '👑' : index < 3 ? '🏆' : '⭐'
        },
        totalChapters,
        hasChapters: totalChapters > 0
      };
    });

    // Format recent novels with update info
    const formattedRecent = (recentNovels || []).slice(0, 6).map(novel => {
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      // Generate mock update info
      const mockUpdateDays = Math.floor(Math.random() * 7) + 1;
      const updateText = mockUpdateDays <= 1 ? 'Hôm nay' : `${mockUpdateDays} ngày trước`;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        cover: formatCoverUrl(novel.novel_cover),
        totalChapters,
        hasChapters: totalChapters > 0,
        updateInfo: {
          lastUpdate: updateText,
          isNew: mockUpdateDays <= 1,
          badge: mockUpdateDays <= 1 ? 'mới' : mockUpdateDays <= 3 ? 'cập nhật' : null
        }
      };
    });

    // Get featured novel (first popular novel with detailed info)
    const featuredNovel = popularNovels && popularNovels.length > 0 ? (() => {
      const novel = popularNovels[0];
      const totalChapters = novel.sections?.reduce((total, section) => {
        return total + (section.chapters?.length || 0);
      }, 0) || 0;

      return {
        id: novel.novel_id,
        title: novel.title,
        author: novel.author,
        summary: novel.summary,
        cover: formatCoverUrl(novel.novel_cover),
        genres: novel.genres || [],
        totalChapters,
        hasChapters: totalChapters > 0,
        latestSection: novel.sections && novel.sections.length > 0 
          ? novel.sections[novel.sections.length - 1] 
          : null
      };
    })() : null;

    // Create categories for mobile browsing
    const categories = [
      { id: 'popular', name: 'Phổ biến', icon: '🔥', count: formattedPopular.length },
      { id: 'top-rated', name: 'Đánh giá cao', icon: '⭐', count: formattedTopRated.length },
      { id: 'recent', name: 'Mới cập nhật', icon: '🆕', count: formattedRecent.length },
      { id: 'completed', name: 'Hoàn thành', icon: '✅', count: 0 },
      { id: 'romance', name: 'Lãng mạn', icon: '💕', count: 0 },
      { id: 'action', name: 'Hành động', icon: '⚔️', count: 0 }
    ];

    return NextResponse.json({
      success: true,
      dashboard: {
        featured: featuredNovel,
        popular: formattedPopular,
        topRated: formattedTopRated,
        recent: formattedRecent,
        categories
      },
      meta: {
        type: 'mobile-dashboard',
        generatedAt: new Date().toISOString(),
        dataFreshness: 'cached-with-fallback'
      },
      cached: true,
      source: 'api_mobile_dashboard'
    });

  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch dashboard data',
      dashboard: {
        featured: null,
        popular: [],
        topRated: [],
        recent: [],
        categories: []
      }
    }, { status: 500 });
  }
}