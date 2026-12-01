'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../lib/AuthContext';
import { db } from '../lib/firebase';
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';
import { MessageCircle, Send, Heart, Trash2 } from 'lucide-react';
import { InlineLoadingSpinner } from './LoadingSpinner';

interface Comment {
  id: string;
  novel_id: string | number;
  user_id: string;
  user_email: string;
  user_name: string;
  user_avatar?: string | null;
  content: string;
  likes: number;
  created_at: Timestamp;
  updated_at: Timestamp;
}

interface CommentSystemProps {
  novelId: string | number;
  novelTitle: string;
}

export default function CommentSystem({ novelId, novelTitle }: CommentSystemProps) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!novelId) return;

    // Query comments for this novel, trying different data types
    const queries = [
      query(
        collection(db, 'comments'),
        where('novel_id', '==', novelId),
        orderBy('created_at', 'desc')
      ),
      query(
        collection(db, 'comments'),
        where('novel_id', '==', String(novelId)),
        orderBy('created_at', 'desc')
      ),
      ...(isNaN(Number(novelId)) ? [] : [
        query(
          collection(db, 'comments'),
          where('novel_id', '==', Number(novelId)),
          orderBy('created_at', 'desc')
        )
      ])
    ];

    // Try the first query, fallback to others if no results
    let unsubscribe: (() => void) | null = null;
    let queryIndex = 0;

    const tryQuery = (index: number) => {
      if (index >= queries.length) {
        setLoading(false);
        return;
      }

      unsubscribe = onSnapshot(
        queries[index],
        (snapshot) => {
          if (snapshot.docs.length > 0 || index === queries.length - 1) {
            const commentsArray = snapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            })) as Comment[];
            
            setComments(commentsArray);
            setLoading(false);
          } else {
            // Try next query
            tryQuery(index + 1);
          }
        },
        (error) => {
          if (error.code === 'failed-precondition') {
            // Try without orderBy if index is missing
            const simpleQuery = query(
              collection(db, 'comments'),
              where('novel_id', '==', index === 0 ? novelId : index === 1 ? String(novelId) : Number(novelId))
            );
            
            unsubscribe = onSnapshot(simpleQuery, (snapshot) => {
              const commentsArray = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
              })) as Comment[];
              setComments(commentsArray);
              setLoading(false);
            });
          } else {
            tryQuery(index + 1);
          }
        }
      );
    };

    tryQuery(0);

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [novelId]);

  const submitComment = async () => {
    if (!user || !newComment.trim()) {
      if (!user) {
        alert('Vui lòng đăng nhập để bình luận.');
      }
      return;
    }

    setSubmitting(true);
    
    try {
      const commentData = {
        novel_id: novelId,
        user_id: user.uid,
        user_email: user.email,
        user_name: user.displayName || user.email?.split('@')[0] || 'Anonymous',
        user_avatar: user.photoURL || null,
        content: newComment.trim(),
        likes: 0,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      };

      await addDoc(collection(db, 'comments'), commentData);
      setNewComment('');
      
    } catch (error) {
      alert('Có lỗi xảy ra khi gửi bình luận. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  const likeComment = async (commentId: string) => {
    if (!user) {
      alert('Vui lòng đăng nhập để thích bình luận.');
      return;
    }

    try {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;

      const isLiked = likedComments.has(commentId);
      const newLikes = isLiked ? comment.likes - 1 : comment.likes + 1;

      const commentRef = doc(db, 'comments', commentId);
      await updateDoc(commentRef, { 
        likes: newLikes,
        updated_at: serverTimestamp()
      });

      setLikedComments(prev => {
        const newSet = new Set(prev);
        if (isLiked) {
          newSet.delete(commentId);
        } else {
          newSet.add(commentId);
        }
        return newSet;
      });

    } catch (error) {
      alert('Có lỗi xảy ra khi cập nhật lượt thích.');
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!user) return;

    const comment = comments.find(c => c.id === commentId);
    if (!comment || comment.user_id !== user.uid) return;

    if (!confirm('Bạn có chắc chắn muốn xóa bình luận này?')) return;

    try {
      await deleteDoc(doc(db, 'comments', commentId));
    } catch (error) {
      alert('Có lỗi xảy ra khi xóa bình luận.');
    }
  };

  const formatTime = (timestamp: Timestamp) => {
    try {
      const date = timestamp.toDate();
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      
      if (diffMins < 1) return 'vừa xong';
      if (diffMins < 60) return `${diffMins} phút trước`;
      
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours} giờ trước`;
      
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays < 7) return `${diffDays} ngày trước`;
      
      return date.toLocaleDateString('vi-VN');
    } catch (error) {
      return 'không rõ thời gian';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100">
        <MessageCircle className="w-6 h-6 text-blue-600" />
        <h3 className="text-xl font-semibold text-gray-800">
          Bình luận ({comments.length})
        </h3>
      </div>

      {/* Comment Form */}
      {user ? (
        <div className="mb-6">
          <div className="flex gap-4">
            {user.photoURL && (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User'}
                className="w-10 h-10 rounded-full border-2 border-blue-100"
              />
            )}
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={`Chia sẻ cảm nghĩ về "${novelTitle}"...`}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                rows={3}
                maxLength={1000}
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">
                  {newComment.length}/1000 ký tự
                </span>
                <button
                  onClick={submitComment}
                  disabled={!newComment.trim() || submitting}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  {submitting ? (
                    <>
                      <InlineLoadingSpinner />
                      Đang gửi...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Gửi bình luận
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <p className="text-blue-700 mb-2">Đăng nhập để tham gia bình luận</p>
          <p className="text-blue-600 text-sm">Chia sẻ cảm nghĩ của bạn về truyện này</p>
        </div>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <InlineLoadingSpinner />
          <span className="ml-2">Đang tải bình luận...</span>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>Chưa có bình luận nào</p>
          <p className="text-sm">Hãy là người đầu tiên chia sẻ cảm nghĩ!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="border border-gray-100 rounded-lg p-4 hover:bg-gray-50/50 transition-colors">
              <div className="flex items-start gap-3">
                {comment.user_avatar ? (
                  <img
                    src={comment.user_avatar}
                    alt={comment.user_name}
                    className="w-10 h-10 rounded-full border-2 border-gray-100"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-medium">
                    {comment.user_name[0]?.toUpperCase()}
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-gray-800">{comment.user_name}</span>
                    <span className="text-xs text-gray-500">{formatTime(comment.created_at)}</span>
                  </div>
                  
                  <p className="text-gray-700 leading-relaxed mb-3">{comment.content}</p>
                  
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => likeComment(comment.id)}
                      disabled={!user}
                      className={`flex items-center gap-1 px-2 py-1 rounded-md text-sm transition-colors ${
                        likedComments.has(comment.id)
                          ? 'text-red-600 bg-red-50'
                          : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                      } ${!user ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                      <Heart className={`w-4 h-4 ${likedComments.has(comment.id) ? 'fill-current' : ''}`} />
                      {comment.likes > 0 && <span>{comment.likes}</span>}
                    </button>
                    
                    {user && user.uid === comment.user_id && (
                      <button
                        onClick={() => deleteComment(comment.id)}
                        className="flex items-center gap-1 px-2 py-1 rounded-md text-sm text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}