// Utility functions for mobile API responses

/**
 * Convert cover path to full API URL
 * @param coverPath - Raw cover path from database
 * @param baseUrl - Base URL for API (optional, will be constructed if not provided)
 * @returns Full URL for image API or null if no cover
 */
export function formatCoverUrl(coverPath: string | null | undefined, baseUrl?: string): string | null {
  if (!coverPath) return null;
  
  // If already a full URL, return as is
  if (coverPath.startsWith('http://') || coverPath.startsWith('https://')) {
    return coverPath;
  }
  
  // If it's already a formatted API URL, return as is
  if (coverPath.startsWith('/api/')) {
    return coverPath;
  }
  
  // Return mobile image endpoint URL with path parameter
  // Don't encode here since Next.js will handle encoding
  return `/api/mobile/image?path=${coverPath}`;
}

/**
 * Format novel for mobile response with proper cover URLs
 * @param novel - Raw novel data from database
 * @param baseUrl - Optional base URL
 * @returns Mobile-formatted novel object
 */
export function formatNovelForMobile(novel: any, baseUrl?: string) {
  return {
    ...novel,
    cover: formatCoverUrl(novel.novel_cover, baseUrl)
  };
}

/**
 * Format multiple novels for mobile response
 * @param novels - Array of raw novel data
 * @param baseUrl - Optional base URL
 * @returns Array of mobile-formatted novels
 */
export function formatNovelsForMobile(novels: any[], baseUrl?: string) {
  return novels.map(novel => formatNovelForMobile(novel, baseUrl));
}