export default function NovelDetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto p-2 sm:p-4">
      {/* Cover và thông tin tổng quan */}
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mb-6 items-center sm:items-start animate-pulse">
        {/* Cover skeleton */}
        <div className="w-32 h-48 sm:w-40 sm:h-60 bg-gray-200 rounded shadow"></div>
        
        <div className="w-full">
          {/* Title skeleton */}
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-3"></div>
          {/* Author skeleton */}
          <div className="h-5 bg-gray-200 rounded w-1/2 mb-4"></div>
          
          {/* Rating skeleton */}
          <div className="flex gap-2 mb-4">
            <div className="h-6 w-24 bg-gray-200 rounded"></div>
            <div className="h-6 w-32 bg-gray-200 rounded"></div>
          </div>
          
          {/* Action buttons skeleton */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
            <div className="h-10 w-32 bg-gray-200 rounded"></div>
            <div className="h-10 w-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>

      {/* Tóm tắt skeleton */}
      <div className="mb-6">
        <div className="h-6 bg-gray-200 rounded w-1/3 mb-3"></div>
        <div className="bg-gray-50 p-2 sm:p-4 rounded shadow space-y-2">
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-full"></div>
          <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          <div className="h-4 bg-gray-200 rounded w-4/6"></div>
        </div>
      </div>

      {/* Danh sách chương skeleton */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="h-7 bg-gray-200 rounded w-48 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-40"></div>
          </div>
          <div className="h-5 bg-gray-200 rounded w-24"></div>
        </div>

        {/* Section skeleton */}
        <div className="space-y-6">
          {[1, 2].map((section) => (
            <div key={section} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Section Header skeleton */}
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-200 p-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 bg-gray-200 rounded-lg"></div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-5 w-16 bg-gray-200 rounded-full"></div>
                      <div className="h-4 w-20 bg-gray-200 rounded"></div>
                    </div>
                    <div className="h-5 bg-gray-200 rounded w-3/4 mb-1"></div>
                    <div className="h-4 bg-gray-200 rounded w-full"></div>
                  </div>
                </div>
              </div>

              {/* Chapters skeleton */}
              <div className="p-4 space-y-2">
                {[1, 2, 3].map((chapter) => (
                  <div key={chapter} className="bg-gray-50 border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="h-5 w-20 bg-gray-200 rounded-full"></div>
                          <div className="h-5 bg-gray-200 rounded w-2/3"></div>
                        </div>
                        <div className="h-4 bg-gray-200 rounded w-full mb-1"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="flex items-center gap-4 mt-2">
                          <div className="h-3 w-24 bg-gray-200 rounded"></div>
                          <div className="h-3 w-20 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Thông tin tác phẩm skeleton */}
      <div className="mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-3"></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
