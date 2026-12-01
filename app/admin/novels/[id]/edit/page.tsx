'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '../../../../lib/AuthContext';
import { getNovelDetail } from '../../../../lib/firestoreService';
import { doc, updateDoc, collection, addDoc, deleteDoc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../../../lib/firebase';
import { isAdminEmail } from '../../../../lib/admin';

interface Chapter {
  chapter_id: number;
  chapter_name: string;
  chapter_link?: string;
  notes?: string;
  hasNext?: boolean;
  hash?: string;
}

interface Section {
  sect_id: string;
  sect_index: number;
  sect_title: string;
  volume_cover?: string;
  chapters?: Chapter[];
}

interface Novel {
  id: string;
  title: string;
  author: string;
  summary: string;
  cover: string | null;
  sections?: Section[];
  // Optional fields that might be added later
  category?: string;
  status?: string;
}

interface NovelForm {
  title: string;
  author: string;
  summary: string;
  cover: File | null;
  // Optional fields that might be added later
  category?: string;
  status?: string;
}



export default function EditNovelPage() {
  const router = useRouter();
  const params = useParams();
  const novelId = params.id as string;
  const { user, loading } = useAuth();
  
  const [novel, setNovel] = useState<Novel | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [currentCover, setCurrentCover] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'basic' | 'sections'>('basic');
  const [editingChapter, setEditingChapter] = useState<{sectionId: string, chapterId: string} | null>(null);
  const [chapterContent, setChapterContent] = useState<string>('');
  const [editingSection, setEditingSection] = useState<{sectionId: string, tempTitle: string} | null>(null);
  const [editingChapterName, setEditingChapterName] = useState<{sectionId: string, chapterId: string, tempName: string} | null>(null);
  const [isSavingContent, setIsSavingContent] = useState(false);
  const [saveProgress, setSaveProgress] = useState<string>('');
  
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

  // Fetch novel data
  useEffect(() => {
    if (user && isAdminEmail(user.email) && novelId) {
      fetchNovel();
    }
  }, [user, novelId]);

  const fetchNovel = async () => {
    try {
      
      const data = await getNovelDetail(novelId, true);
      if (data) {
             setNovel({
              id: data.novel_id,
              title: data.title,
              author: data.author,
              summary: data.summary || '',
              cover: data.novel_cover || null,
              sections: data.sections || []
            });
        setForm({
          title: data.title,
          author: data.author,
          summary: data.summary || '',
          cover: null
        });

        if (data.novel_cover) {
          setCurrentCover(data.novel_cover);
        }
      } else {
        alert('Không tìm thấy truyện với ID: ' + novelId);
        router.push('/admin/novels');
        return;
      }

    } catch (error) {
      alert('Có lỗi xảy ra khi tải thông tin truyện!');
      router.push('/admin/novels');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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

    if (isSubmitting) {
      return; // Prevent double submission
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let coverPath = currentCover;
      
      // Upload new cover if exists
      if (form.cover) {
        const newCoverPath = await uploadCover(form.cover);
        if (!newCoverPath) {
          setSubmitError('Lỗi khi upload ảnh bìa. Vui lòng thử lại.');
          return;
        }
        coverPath = newCoverPath;
        
        // Note: Old cover deletion from Backblaze B2 not implemented yet
        // The old cover will remain in storage until manually cleaned up
      }

      // Update novel in Firestore
      const novelRef = doc(db, 'novels', novelId);
      const updateData = {
        title: form.title,
        author: form.author,
        summary: form.summary,
        novel_cover: coverPath
      };
      
      await updateDoc(novelRef, updateData);

      alert('Cập nhật truyện thành công!');
      router.push('/admin/novels');

    } catch (error) {
      setSubmitError('Có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getCurrentCoverUrl = () => {
    if (coverPreview) return coverPreview;
    if (currentCover) {
      return `/api/image/${encodeURIComponent(currentCover)}`;
    }
    return null;
  };

  // Section management functions
  const startEditingSection = (sectionId: string, currentTitle: string) => {
    setEditingSection({ sectionId, tempTitle: currentTitle });
  };

  const saveSectionTitle = async () => {
    if (!editingSection) return;
    
    try {
      const sectionRef = doc(db, 'novels', novelId, 'sections', editingSection.sectionId);
      await updateDoc(sectionRef, { sect_title: editingSection.tempTitle });
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.map(section => 
            section.sect_id === editingSection.sectionId 
              ? { ...section, sect_title: editingSection.tempTitle }
              : section
          ) || []
        };
      });
      
      setEditingSection(null);
    } catch (error) {
      setSubmitError('Lỗi khi cập nhật tên section: ' + (error as Error).message);
    }
  };

  const cancelSectionEdit = () => {
    setEditingSection(null);
  };

  const startEditingChapterName = (sectionId: string, chapterId: string, currentName: string) => {
    setEditingChapterName({ sectionId, chapterId, tempName: currentName });
  };

  const saveChapterName = async () => {
    if (!editingChapterName) return;
    
    try {
      const chapterRef = doc(db, 'novels', novelId, 'sections', editingChapterName.sectionId, 'chapters', editingChapterName.chapterId);
      
      // Check if document exists first
      const chapterSnap = await getDoc(chapterRef);
      if (chapterSnap.exists()) {
        // Document exists, use updateDoc
        await updateDoc(chapterRef, { chapter_name: editingChapterName.tempName });
      } else {
        // Document doesn't exist, use setDoc
        await setDoc(chapterRef, { 
          chapter_name: editingChapterName.tempName,
          hasNext: false
        });
      }
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.map(section => 
            section.sect_id === editingChapterName.sectionId 
              ? {
                  ...section,
                  chapters: section.chapters?.map(chapter => 
                    chapter.chapter_id.toString() === editingChapterName.chapterId
                      ? { ...chapter, chapter_name: editingChapterName.tempName }
                      : chapter
                  ) || []
                }
              : section
          ) || []
        };
      });
      
      setEditingChapterName(null);
    } catch (error) {
      setSubmitError('Lỗi khi cập nhật tên chapter: ' + (error as Error).message);
    }
  };

  const cancelChapterNameEdit = () => {
    setEditingChapterName(null);
  };

  const addNewSection = async () => {
    try {
      const newSectionData = {
        sect_index: (novel?.sections?.length || 0) + 1,
        sect_title: `Section ${(novel?.sections?.length || 0) + 1}`
        // Remove volume_cover field to avoid undefined value
      };
      
      const sectionRef = await addDoc(collection(db, 'novels', novelId, 'sections'), newSectionData);
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: [
            ...(prev.sections || []),
            {
              sect_id: sectionRef.id,
              ...newSectionData,
              volume_cover: undefined, // Set to undefined to match interface
              chapters: []
            }
          ]
        };
      });
    } catch (error) {
      setSubmitError('Lỗi khi thêm section: ' + (error as Error).message);
    }
  };

  const addNewChapter = async (sectionId: string) => {
    try {
      const section = novel?.sections?.find(s => s.sect_id === sectionId);
      const newChapterIndex = (section?.chapters?.length || 0) + 1;
      
      
      const newChapterData = {
        chapter_name: `Chapter ${newChapterIndex}`,
        hasNext: false
        // Remove undefined fields to avoid Firestore errors
      };
      
      
      const chapterRef = await addDoc(collection(db, 'novels', novelId, 'sections', sectionId, 'chapters'), newChapterData);
      
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.map(section => 
            section.sect_id === sectionId 
              ? {
                  ...section,
                  chapters: [
                    ...(section.chapters || []),
                    {
                      chapter_id: parseInt(chapterRef.id) || newChapterIndex,
                      ...newChapterData,
                      chapter_link: undefined,
                      notes: undefined,
                      hash: undefined
                    }
                  ]
                }
              : section
          ) || []
        };
      });
      
    } catch (error) {
      setSubmitError('Lỗi khi thêm chapter: ' + (error as Error).message);
    }
  };

  const deleteSection = async (sectionId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa section này? Tất cả chapters trong section sẽ bị xóa.')) {
      return;
    }
    
    try {
      // Delete all chapters in the section first
      const section = novel?.sections?.find(s => s.sect_id === sectionId);
      if (section?.chapters) {
        for (const chapter of section.chapters) {
          await deleteDoc(doc(db, 'novels', novelId, 'sections', sectionId, 'chapters', chapter.chapter_id.toString()));
        }
      }
      
      // Delete the section
      await deleteDoc(doc(db, 'novels', novelId, 'sections', sectionId));
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.filter(section => section.sect_id !== sectionId) || []
        };
      });
    } catch (error) {
      setSubmitError('Lỗi khi xóa section');
    }
  };

  const deleteChapter = async (sectionId: string, chapterId: string) => {
    if (!confirm('Bạn có chắc chắn muốn xóa chapter này?')) {
      return;
    }
    
    try {
      await deleteDoc(doc(db, 'novels', novelId, 'sections', sectionId, 'chapters', chapterId));
      
      // Update local state
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.map(section => 
            section.sect_id === sectionId 
              ? {
                  ...section,
                  chapters: section.chapters?.filter(chapter => chapter.chapter_id.toString() !== chapterId) || []
                }
              : section
          ) || []
        };
      });
    } catch (error) {
      setSubmitError('Lỗi khi xóa chapter');
    }
  };

  // Chapter content management functions
  const openChapterEditor = async (sectionId: string, chapterId: string) => {
    try {
      setEditingChapter({ sectionId, chapterId });
      
      // First try to get content from Firestore document directly
      const chapterRef = doc(db, 'novels', novelId, 'sections', sectionId, 'chapters', chapterId);
      const chapterSnap = await getDoc(chapterRef);
      
      
      if (chapterSnap.exists()) {
        const chapterData = chapterSnap.data();
        
        // Check for content in various possible fields
        let content = '';
        if (chapterData.content) {
          content = chapterData.content;
        } else if (chapterData.text) {
          content = chapterData.text;
        } else if (chapterData.body) {
          content = chapterData.body;
        } else if (chapterData.data) {
          content = chapterData.data;
        } else if (chapterData.hash) {
          // If no direct content but has hash, fetch from API route
          try {
            const response = await fetch(`/api/content-edit/${chapterData.hash}`);
            
            if (response.ok) {
              const data = await response.json();
              
              if (data.content) {
                // Show raw content format for editing: "t:text" or "i:image_path"
                content = data.content;
              } else {
                content = `[Content not found in Backblaze B2 with hash: ${chapterData.hash}]`;
              }
            } else {
              const errorData = await response.json();
              content = `[Error fetching content: ${errorData.error || 'Unknown error'}]`;
            }
          } catch (apiError) {
            content = `[Error fetching content from Backblaze B2: ${(apiError as Error).message}]`;
          }
        }
        
        setChapterContent(content);
      } else {
        setChapterContent('');
      }
    } catch (error) {
      setSubmitError('Lỗi khi mở editor chapter: ' + (error as Error).message);
    }
  };

  const saveChapterContent = async () => {
    if (!editingChapter || isSavingContent) return;
    
    try {
      setIsSavingContent(true);
      setSaveProgress('Đang chuẩn bị nội dung...');
      
      // Step 1: Content is already in raw format (t:text or i:image_path)
      setSaveProgress('Đang xử lý nội dung...');
      const formattedContent = chapterContent; // Content is already in correct format
      
      
      // Step 2: Calculate MD5 hash of the formatted content
      setSaveProgress('Đang tính toán MD5 hash...');
      const crypto = await import('crypto');
      const newHash = crypto.createHash('md5').update(formattedContent, 'utf8').digest('hex');
      
      // Step 3: Upload content to Backblaze B2 with new hash as filename
      setSaveProgress('Đang upload lên Backblaze B2...');
      const uploadResponse = await fetch(`/api/content-edit/${newHash}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await user?.getIdToken()}`
        },
        body: JSON.stringify({ content: formattedContent })
      });
      
      if (!uploadResponse.ok) {
        const errorData = await uploadResponse.json();
        throw new Error(`Failed to upload to Backblaze B2: ${errorData.error || 'Unknown error'}`);
      }
      
      
      // Step 4: Update Firestore with new hash and content
      setSaveProgress('Đang cập nhật Firestore...');
      const chapterRef = doc(db, 'novels', novelId, 'sections', editingChapter.sectionId, 'chapters', editingChapter.chapterId);
      await updateDoc(chapterRef, { 
        hash: newHash,  // Update hash with new MD5
        content: chapterContent,  // Save formatted content for backup
        text: chapterContent
      });
      
      
      // Step 5: Update local state
      setSaveProgress('Đang cập nhật giao diện...');
      setNovel(prev => {
        if (!prev) return prev;
        return {
          ...prev,
          sections: prev.sections?.map(section => 
            section.sect_id === editingChapter.sectionId 
              ? {
                  ...section,
                  chapters: section.chapters?.map(chapter => 
                    chapter.chapter_id.toString() === editingChapter.chapterId
                      ? { ...chapter, hash: newHash, content: chapterContent, text: chapterContent }
                      : chapter
                  ) || []
                }
              : section
          ) || []
        };
      });
      
      setSaveProgress('Hoàn thành!');
      
      // Show success message for 2 seconds then close
      setTimeout(() => {
        setEditingChapter(null);
        setChapterContent('');
        setIsSavingContent(false);
        setSaveProgress('');
      }, 2000);
      
    } catch (error) {
      setSubmitError('Lỗi khi lưu nội dung chapter: ' + (error as Error).message);
      setIsSavingContent(false);
      setSaveProgress('');
    }
  };

  const cancelChapterEdit = () => {
    if (isSavingContent) return; // Prevent closing while saving
    setEditingChapter(null);
    setChapterContent('');
    setIsSavingContent(false);
    setSaveProgress('');
  };

  if (loading || (!user || !isAdminEmail(user.email))) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Đang kiểm tra quyền truy cập...</div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg">Đang tải thông tin truyện...</div>
      </div>
    );
  }

  if (!novel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-red-600">Không tìm thấy truyện!</div>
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
              <h1 className="text-2xl font-bold text-gray-900">Chỉnh sửa truyện</h1>
              <p className="text-gray-600">Cập nhật thông tin truyện: {novel?.title}</p>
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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              <button
                type="button"
                onClick={() => setActiveTab('basic')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'basic'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Thông tin cơ bản
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sections')}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'sections'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Sections & Chapters
              </button>
            </nav>
          </div>
        </div>

        {activeTab === 'basic' ? (
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
        
        {/* Cover Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Ảnh bìa
          </label>
          <div className="flex items-start gap-6">
            <div className="flex-shrink-0">
              {getCurrentCoverUrl() ? (
                <img
                  src={getCurrentCoverUrl()!}
                  alt="Cover Preview"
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
                Chọn ảnh bìa mới hoặc giữ nguyên ảnh hiện tại (JPG, PNG). Kích thước khuyến nghị: 300x450px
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

        {/* Error Message */}
        {submitError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Lỗi cập nhật</h3>
                <div className="mt-2 text-sm text-red-700">
                  {submitError}
                </div>
              </div>
            </div>
          </div>
        )}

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
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            {isSubmitting ? 'Đang cập nhật...' : 'Cập nhật truyện'}
          </button>
        </div>
      </form>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium text-gray-900">Quản lý Sections & Chapters</h3>
              <button
                type="button"
                onClick={addNewSection}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Thêm Section
              </button>
            </div>

            {!novel?.sections || novel.sections.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">Chưa có section nào</h3>
                <p className="text-gray-500 mb-4">Bắt đầu bằng cách thêm section đầu tiên</p>
                <button
                  type="button"
                  onClick={addNewSection}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  Thêm Section đầu tiên
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {novel.sections.map((section, sectionIndex) => (
                  <div key={section.sect_id} className="border border-gray-200 rounded-lg p-4">
                    {/* Section Header */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex-1">
                        {editingSection?.sectionId === section.sect_id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={editingSection.tempTitle}
                              onChange={(e) => setEditingSection({ ...editingSection, tempTitle: e.target.value })}
                              className="text-lg font-semibold text-gray-900 border border-blue-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Tên section..."
                              autoFocus
                            />
                            <button
                              onClick={saveSectionTitle}
                              className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded transition-colors"
                            >
                              Lưu
                            </button>
                            <button
                              onClick={cancelSectionEdit}
                              className="px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs font-medium rounded transition-colors"
                            >
                              Hủy
                            </button>
                          </div>
                        ) : (
                          <div 
                            className="text-lg font-semibold text-gray-900 cursor-pointer hover:bg-gray-50 px-2 py-1 rounded"
                            onClick={() => startEditingSection(section.sect_id, section.sect_title)}
                          >
                            {section.sect_title}
                          </div>
                        )}
                        <div className="text-sm text-gray-500 mt-1">
                          Section {section.sect_index} • {section.chapters?.length || 0} chapters
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => addNewChapter(section.sect_id)}
                          className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded transition-colors flex items-center gap-1"
                        >
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Thêm Chapter
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSection(section.sect_id)}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded transition-colors"
                        >
                          Xóa Section
                        </button>
                      </div>
                    </div>

                    {/* Chapters List */}
                    {!section.chapters || section.chapters.length === 0 ? (
                      <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <div className="text-4xl mb-2">📄</div>
                        <p className="text-gray-500 text-sm">Chưa có chapter nào trong section này</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {section.chapters.map((chapter, chapterIndex) => (
                          <div key={chapter.chapter_id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                            <div className="flex-1">
                              {editingChapterName?.sectionId === section.sect_id && editingChapterName?.chapterId === chapter.chapter_id.toString() ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    value={editingChapterName.tempName}
                                    onChange={(e) => setEditingChapterName({ ...editingChapterName, tempName: e.target.value })}
                                    className="font-medium text-gray-900 border border-blue-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex-1"
                                    placeholder="Tên chapter..."
                                    autoFocus
                                  />
                                  <button
                                    onClick={saveChapterName}
                                    className="px-2 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded transition-colors"
                                  >
                                    Lưu
                                  </button>
                                  <button
                                    onClick={cancelChapterNameEdit}
                                    className="px-2 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs font-medium rounded transition-colors"
                                  >
                                    Hủy
                                  </button>
                                </div>
                              ) : (
                                <div 
                                  className="font-medium text-gray-900 cursor-pointer hover:bg-white px-2 py-1 rounded"
                                  onClick={() => startEditingChapterName(section.sect_id, chapter.chapter_id.toString(), chapter.chapter_name)}
                                >
                                  {chapter.chapter_name}
                                </div>
                              )}
                              <div className="text-xs text-gray-500 mt-1">
                                Chapter {chapter.chapter_id} • {chapter.hash ? 'Có nội dung' : 'Chưa có nội dung'}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openChapterEditor(section.sect_id, chapter.chapter_id.toString())}
                                className="px-2 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded transition-colors"
                              >
                                Sửa nội dung
                              </button>
                              <button
                                type="button"
                                onClick={() => window.open(`/chapter/${chapter.chapter_id}?novelId=${novelId}&sectionId=${section.sect_id}&novelTitle=${encodeURIComponent(novel?.title || '')}`, '_blank')}
                                className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded transition-colors"
                              >
                                Xem
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteChapter(section.sect_id, chapter.chapter_id.toString())}
                                className="px-2 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-medium rounded transition-colors"
                              >
                                Xóa
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Chapter Content Editor Modal */}
        {editingChapter && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] flex flex-col">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">
                  Sửa nội dung Chapter
                </h3>
                <button
                  onClick={cancelChapterEdit}
                  disabled={isSavingContent}
                  className="text-gray-400 hover:text-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="flex-1 p-6 overflow-hidden">
                <div className="mb-4">
                  <div className="text-sm text-gray-600 mb-2">
                    Chapter ID: {editingChapter?.chapterId} | Section ID: {editingChapter?.sectionId}
                  </div>
                  {chapterContent.includes('[Content available in Backblaze B2') && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                      <div className="text-sm text-yellow-800">
                        <strong>Lưu ý:</strong> Nội dung này được lưu trữ trong Backblaze B2. 
                        Bạn có thể chỉnh sửa và lưu nội dung mới vào Backblaze B2.
                      </div>
                    </div>
                  )}
                  {chapterContent.includes('[Content not found in Backblaze B2') && (
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-4">
                      <div className="text-sm text-orange-800">
                        <strong>Thông báo:</strong> Không tìm thấy nội dung trong Backblaze B2. 
                        Bạn có thể nhập nội dung mới và lưu vào Backblaze B2.
                      </div>
                    </div>
                  )}
                  {chapterContent.includes('[Error fetching content') && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                      <div className="text-sm text-red-800">
                        <strong>Lỗi:</strong> Không thể tải nội dung từ Backblaze B2. 
                        Bạn có thể nhập nội dung mới và lưu vào Backblaze B2.
                      </div>
                    </div>
                  )}
                </div>
                <textarea
                  value={chapterContent}
                  onChange={(e) => setChapterContent(e.target.value)}
                  className="w-full h-full min-h-[400px] p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Nhập nội dung chapter..."
                />
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-between p-6 border-t border-gray-200">
                <div className="flex-1">
                  {isSavingContent && (
                    <div className="flex items-center gap-3">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span className="text-sm text-gray-600">{saveProgress}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={cancelChapterEdit}
                    disabled={isSavingContent}
                    className="px-4 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Hủy
                  </button>
                  <button
                    onClick={saveChapterContent}
                    disabled={isSavingContent}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSavingContent ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Đang lưu...
                      </>
                    ) : (
                      'Lưu nội dung'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
