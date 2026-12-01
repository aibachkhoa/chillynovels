'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../../lib/AuthContext';
import { isAdminEmail } from '../../../lib/admin';

interface NovelForm {
  title: string;
  author: string;
  summary: string;
  cover: File | null;
}

// Function to generate unique novel ID
const generateNovelId = () => {
  return 'novel' + Math.random().toString(36).substr(2, 9);
};

export default function NewNovelPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  
  const [form, setForm] = useState<NovelForm>({
    title: '',
    author: '',
    summary: '',
    cover: null
  });

  // Check if user is admin
  useEffect(() => {
    if (!loading && (!user || !isAdminEmail(user.email))) {
      router.push('/');
      return;
    }
  }, [user, loading, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setForm(prev => ({ ...prev, cover: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setCoverPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadCover = async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const idToken = await user?.getIdToken();
      const response = await fetch('/api/upload/image', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        return null;
      }

      const result = await response.json();
      return result.fileName;
    } catch (error) {
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.title || !form.author) {
      alert('Vui lòng điền đầy đủ thông tin bắt buộc!');
      return;
    }

    setIsSubmitting(true);

    try {
      let coverPath = null;
      
      // Upload cover if exists
      if (form.cover) {
        coverPath = await uploadCover(form.cover);
        if (!coverPath) {
          alert('Lỗi khi upload ảnh bìa. Vui lòng thử lại.');
          setIsSubmitting(false);
          return;
        }
      }

      // Generate unique ID for the novel
      const novelId = generateNovelId();

      // Insert novel into Firestore
      try {
        // TODO: Implement Firestore insert logic
        const novelData = {
          novel_id: novelId,
          title: form.title,
          author: form.author,
          summary: form.summary,
          novel_cover: coverPath,
          visible: false  // Mặc định ẩn, admin bật trong trang quản lý
        };
        
        alert('Tính năng thêm truyện vào Firestore chưa được triển khai. Vui lòng thêm trực tiếp vào Firestore Console.');
        return;
      } catch (error) {
        alert('Lỗi khi thêm truyện: ' + (error as Error).message);
        return;
      }

      alert('Thêm truyện thành công!');
      router.push('/admin/novels');

    } catch (error) {
      alert('Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || (!user || !isAdminEmail(user.email))) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Đang kiểm tra quyền truy cập...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Thêm truyện mới</h1>
              <p className="text-gray-600">Điền thông tin để thêm truyện mới vào hệ thống</p>
            </div>
            <button
              onClick={() => router.push('/admin/novels')}
              className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors"
            >
              ← Quay lại
            </button>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
          
          {/* Cover Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Ảnh bìa
            </label>
            <div className="flex items-start gap-6">
              <div className="flex-shrink-0">
                {coverPreview ? (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-32 h-48 object-cover rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-32 h-48 bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <p className="text-sm text-gray-500 mt-2">
                  Chọn ảnh bìa cho truyện (JPG, PNG). Kích thước khuyến nghị: 300x450px
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Tên truyện <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                required
                value={form.title}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nhập tên truyện..."
              />
            </div>

            {/* Author */}
            <div>
              <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-2">
                Tác giả <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="author"
                name="author"
                required
                value={form.author}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nhập tên tác giả..."
              />
            </div>

          </div>

          {/* Summary */}
          <div>
            <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">
              Tóm tắt truyện
            </label>
            <textarea
              id="summary"
              name="summary"
              rows={6}
              value={form.summary}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Nhập tóm tắt nội dung truyện..."
            />
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={() => router.push('/admin/novels')}
              className="px-6 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-medium rounded-lg transition-colors"
            >
              {isSubmitting ? 'Đang thêm...' : 'Thêm truyện'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}