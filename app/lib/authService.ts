// Authentication service
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs,
  updateDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';

export interface UserData {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt?: any;
  lastLogin?: any;
}

export interface ReadingProgress {
  novelId: string;
  chapterId: string;
  sectionId: string;
  timestamp: any;
  chapterName?: string;
  novelTitle?: string;
  scrollPosition?: number;
}

export interface Bookmark {
  novelId: string;
  novelTitle: string;
  novelCover?: string;
  addedAt: any;
}

class AuthService {
  // Sign in with Google
  async signInWithGoogle(): Promise<User | null> {
    try {
      // Check if Firebase is properly configured
      if (!auth || !googleProvider) {
        throw new Error('Firebase authentication is not properly configured');
      }

      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Save or update user data in Firestore
      await this.saveUserData(user);
      
      return user;
    } catch (error: any) {
      // Handle specific Firebase errors
      if (error?.code === 'auth/configuration-not-found') {
        throw new Error('🚨 Firebase Authentication chưa được enable!\n\n' +
          '✅ Giải pháp:\n' +
          '1. Truy cập https://console.firebase.google.com/project/chillynovels/authentication\n' +
          '2. Click "Get started"\n' +
          '3. Enable Google provider\n' +
          '4. Thêm "localhost" vào Authorized domains');
      } else if (error?.code === 'auth/invalid-api-key' || error?.message?.includes('api-key-not-valid')) {
        throw new Error('Firebase API key không hợp lệ. Bạn cần cập nhật file .env.local với API key thực từ Firebase Console.');
      } else if (error?.code === 'auth/popup-closed-by-user') {
        throw new Error('Sign-in popup was closed before completing the sign-in process.');
      } else if (error?.code === 'auth/popup-blocked') {
        throw new Error('Sign-in popup was blocked by your browser. Please enable popups for this site.');
      } else if (error?.message?.includes('configuration')) {
        throw new Error('Lỗi cấu hình Firebase. Vui lòng kiểm tra lại file .env.local và Firebase project settings.');
      }
      
      throw error;
    }
  }

  // Sign out
  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw error;
    }
  }

  // Save user data to Firestore
  async saveUserData(user: User): Promise<void> {
    try {
      const userRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userRef);
      
      const userData: UserData = {
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        lastLogin: serverTimestamp(),
      };

      if (!userDoc.exists()) {
        userData.createdAt = serverTimestamp();
      }

      await setDoc(userRef, userData, { merge: true });
    } catch (error) {
      throw error;
    }
  }

  // Save reading progress
  async saveReadingProgress(
    userId: string, 
    progress: Omit<ReadingProgress, 'timestamp'>
  ): Promise<void> {
    try {
      const progressRef = doc(
        db, 
        'users', 
        userId, 
        'readingProgress', 
        `${progress.novelId}_${progress.chapterId}`
      );
      
      await setDoc(progressRef, {
        ...progress,
        timestamp: serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  // Get reading progress for a novel
  async getReadingProgress(userId: string, novelId: string): Promise<ReadingProgress | null> {
    try {
      const progressQuery = query(
        collection(db, 'users', userId, 'readingProgress'),
        where('novelId', '==', novelId)
      );
      
      const querySnapshot = await getDocs(progressQuery);
      
      if (!querySnapshot.empty) {
        const latestProgress = querySnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as unknown as ReadingProgress))
          .sort((a, b) => b.timestamp?.toMillis() - a.timestamp?.toMillis())[0];
        
        return latestProgress;
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  // Get all reading progress for user
  async getAllReadingProgress(userId: string): Promise<ReadingProgress[]> {
    try {
      const progressQuery = collection(db, 'users', userId, 'readingProgress');
      const querySnapshot = await getDocs(progressQuery);
      
      return querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as unknown as ReadingProgress))
        .sort((a, b) => b.timestamp?.toMillis() - a.timestamp?.toMillis());
    } catch (error) {
      return [];
    }
  }

  // Add bookmark
  async addBookmark(userId: string, bookmark: Omit<Bookmark, 'addedAt'>): Promise<void> {
    try {
      const bookmarkRef = doc(db, 'users', userId, 'bookmarks', bookmark.novelId);
      
      await setDoc(bookmarkRef, {
        ...bookmark,
        addedAt: serverTimestamp(),
      });
    } catch (error) {
      throw error;
    }
  }

  // Remove bookmark
  async removeBookmark(userId: string, novelId: string): Promise<void> {
    try {
      const bookmarkRef = doc(db, 'users', userId, 'bookmarks', novelId);
      await setDoc(bookmarkRef, { removed: true, removedAt: serverTimestamp() }, { merge: true });
    } catch (error) {
      throw error;
    }
  }

  // Get bookmarks
  async getBookmarks(userId: string): Promise<Bookmark[]> {
    try {
      const bookmarksQuery = query(
        collection(db, 'users', userId, 'bookmarks'),
        where('removed', '!=', true)
      );
      
      const querySnapshot = await getDocs(bookmarksQuery);
      
      return querySnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as unknown as Bookmark))
        .sort((a, b) => b.addedAt?.toMillis() - a.addedAt?.toMillis());
    } catch (error) {
      return [];
    }
  }

  // Check if novel is bookmarked
  async isBookmarked(userId: string, novelId: string): Promise<boolean> {
    try {
      const bookmarkRef = doc(db, 'users', userId, 'bookmarks', novelId);
      const bookmarkDoc = await getDoc(bookmarkRef);
      
      return bookmarkDoc.exists() && !bookmarkDoc.data()?.removed;
    } catch (error) {
      return false;
    }
  }

  // Auth state observer
  onAuthStateChange(callback: (user: User | null) => void) {
    return onAuthStateChanged(auth, callback);
  }

  // Get current user
  getCurrentUser(): User | null {
    return auth.currentUser;
  }
}

export const authService = new AuthService();