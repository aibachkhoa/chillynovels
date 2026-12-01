'use client';
import Image from "next/image";
import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../lib/AuthContext";
import LoginButton from "./LoginButton";
import UserMenu from "./UserMenu";
import Link from "next/link";
import { isAdminEmail } from '../lib/admin';

export default function Header() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [showGenresDropdown, setShowGenresDropdown] = useState(false);
  const [genres, setGenres] = useState<any[]>([]);
  const [loadingGenres, setLoadingGenres] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const genresDropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user, loading } = useAuth();

  const handleSearch = useCallback(async (keyword: string) => {
    if (!keyword.trim()) {
      setResults([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    try {
      // Sử dụng API endpoint để tận dụng cache
      const response = await fetch(`/api/novels/search?q=${encodeURIComponent(keyword)}&limit=10&type=all`);
      const data = await response.json();
      
      if (data.success && data.novels) {
        // Xử lý cover nếu có
        const formattedResults = data.novels.map((novel: any) => ({
          novel_id: novel.id,
          title: novel.title,
          author: novel.author,
          summary: novel.summary,
          novel_cover: novel.cover,
          genres: novel.genres || [],
          cover: novel.cover ? `/api/image/${encodeURIComponent(novel.cover)}` : null
        }));
        setResults(formattedResults);
        setShowDropdown(true);
      } else {
        setResults([]);
        setShowDropdown(true);
      }
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
      setShowDropdown(false);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounce search khi người dùng gõ
  useEffect(() => {
    // Clear timeout trước đó
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!query.trim()) {
      setResults([]);
      setShowDropdown(false);
      setIsSearching(false);
      return;
    }

    // Set timeout để search sau 300ms khi người dùng ngừng gõ
    searchTimeoutRef.current = setTimeout(() => {
      handleSearch(query);
    }, 300);

    // Cleanup
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [query, handleSearch]);

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && query.trim()) {
      // Clear timeout và search ngay lập tức
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      handleSearch(query);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
      setQuery("");
      setResults([]);
    }
  }

  function handleResultClick(novel_id: string) {
    setShowDropdown(false);
    setQuery("");
    setResults([]);
    router.push(`/novel/${novel_id}`);
  }

  // Load genres from API
  useEffect(() => {
    const loadGenres = async () => {
      setLoadingGenres(true);
      try {
        const response = await fetch('/api/genres?fromCollection=true&includeCount=true');
        const data = await response.json();
        console.log('Genres API response:', data);
        if (data.success && data.genres && Array.isArray(data.genres)) {
          setGenres(data.genres);
          console.log(`✅ Loaded ${data.genres.length} genres`);
        } else {
          console.warn('Genres API returned invalid data:', data);
          setGenres([]);
        }
      } catch (error) {
        console.error('Error loading genres:', error);
        setGenres([]);
      } finally {
        setLoadingGenres(false);
      }
    };
    loadGenres();
  }, []);


  function handleGenreClick(genreName: string) {
    setShowGenresDropdown(false);
    router.push(`/genre/${encodeURIComponent(genreName)}`);
  }

  return (
    <header className="w-full bg-white shadow sticky top-0 z-50 border-b border-gray-100">
      <div className="flex w-full h-12 sm:h-16">
        {/* Left Section */}
        <div className="flex items-center justify-start px-2 sm:px-4 flex-shrink-0 gap-2 sm:gap-4">
          <Image src="/favicon.png" alt="Chilly Novels Logo" width={24} height={24} className="sm:w-8 sm:h-8" />
          <a href="/" className="ml-1 sm:ml-2 text-sm sm:text-xl font-bold text-[#2e2e2e] tracking-tight select-none hover:underline whitespace-nowrap">
            <span className="hidden sm:inline">Chilly Novels</span>
            <span className="sm:hidden">Chilly</span>
          </a>
          
          {/* Navigation Items */}
          <div className="flex items-center gap-2 sm:gap-4 ml-2 sm:ml-4">
            <Link 
              href="/"
              className="text-sm sm:text-base text-gray-700 hover:text-blue-600 font-medium transition-colors whitespace-nowrap"
            >
              Trang chủ
            </Link>
            
            {/* Genres Dropdown */}
            <div 
              className="relative" 
              ref={genresDropdownRef}
              onMouseEnter={() => setShowGenresDropdown(true)}
              onMouseLeave={() => setShowGenresDropdown(false)}
            >
              <button
                className="text-sm sm:text-base text-gray-700 hover:text-blue-600 font-medium transition-colors whitespace-nowrap"
              >
                Thể loại
              </button>
              
              {showGenresDropdown && (
                <div
                  className="absolute left-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl z-50 p-4 min-w-[400px] sm:min-w-[500px] max-w-[90vw] max-h-[600px] overflow-y-auto"
                  onMouseEnter={() => setShowGenresDropdown(true)}
                  onMouseLeave={() => setShowGenresDropdown(false)}
                >
                  {loadingGenres ? (
                    <div className="py-8 text-center">
                      <div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <p className="mt-2 text-sm text-gray-500">Đang tải...</p>
                    </div>
                  ) : genres.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {genres.map((genre) => (
                        <button
                          key={genre.name}
                          onClick={() => handleGenreClick(genre.name)}
                          className="text-left px-3 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-sm border border-transparent hover:border-blue-200"
                        >
                          <div className="font-medium">{genre.name}</div>
                          {genre.count !== undefined && (
                            <div className="text-xs text-gray-500 mt-1">
                              {genre.count} truyện
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-gray-400">
                      <p className="text-sm">Không có thể loại nào</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        {/* Center Section */}
        <div className="flex items-center justify-center relative px-2 sm:px-0 flex-1 min-w-0">
          <div className="relative w-full max-w-md sm:max-w-2xl">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Tìm kiếm truyện, tác giả..."
              className="w-full rounded-full border border-gray-200 bg-gray-50 px-3 sm:px-5 py-1.5 sm:py-2 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-400 transition pr-8 sm:pr-10"
              autoComplete="off"
              onFocus={() => { if (results.length > 0 || query.trim()) setShowDropdown(true); }}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
            />
            {isSearching && (
              <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
            {showDropdown && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                {isSearching ? (
                  <div className="px-4 py-8 text-center">
                    <div className="inline-block w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="mt-2 text-sm text-gray-500">Đang tìm kiếm...</p>
                  </div>
                ) : results.length > 0 ? (
                  <>
                    {results.map((novel) => (
                      <div
                        key={novel.novel_id}
                        className="px-4 py-2 hover:bg-blue-50 cursor-pointer flex items-center gap-3 border-b border-gray-100 last:border-b-0"
                        onMouseDown={() => handleResultClick(novel.novel_id)}
                      >
                        {novel.cover ? (
                          <img 
                            src={novel.cover} 
                            alt={novel.title} 
                            className="w-10 h-14 sm:w-12 sm:h-16 object-cover rounded flex-shrink-0" 
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-10 h-14 sm:w-12 sm:h-16 bg-gray-200 rounded flex-shrink-0 flex items-center justify-center">
                            <span className="text-gray-400 text-xs">📚</span>
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-sm sm:text-base text-gray-800 line-clamp-1">{novel.title}</div>
                          <div className="text-xs text-gray-500 line-clamp-1">{novel.author || 'Không rõ tác giả'}</div>
                          {novel.genres && novel.genres.length > 0 && (
                            <div className="text-xs text-gray-400 mt-1 line-clamp-1">
                              {novel.genres.slice(0, 3).join(', ')}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                ) : query.trim() ? (
                  <div className="px-4 py-8 text-center text-gray-400">
                    <p className="text-sm">Không tìm thấy kết quả cho "{query}"</p>
                    <p className="text-xs mt-1">Thử tìm kiếm với từ khóa khác</p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
        {/* Right Section - Admin + Authentication */}
        <div className="flex items-center justify-end px-1 sm:px-4 gap-1 sm:gap-3 flex-shrink-0">

          {/* Admin Panel Button - only for admins */}
          {user && isAdminEmail(user.email) && (
            <button
              onClick={() => router.push('/admin/novels')}
              className="px-1.5 sm:px-4 py-1 sm:py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs sm:text-sm font-medium rounded sm:rounded-lg transition-all duration-200 shadow-sm hover:shadow-md flex items-center gap-0.5 sm:gap-2 whitespace-nowrap"
            >
              <svg className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              <span className="hidden lg:inline">Quản lý truyện</span>
              <span className="lg:hidden">QL</span>
            </button>
          )}
          
          {loading ? (
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gray-200 rounded-full animate-pulse flex-shrink-0"></div>
          ) : user ? (
            <UserMenu />
          ) : (
            <LoginButton className="text-xs sm:text-sm px-2 sm:px-4 py-1.5 sm:py-2" />
          )}
        </div>
      </div>
    </header>
  );
}
