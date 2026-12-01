// Firestore service for novels data
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  deleteDoc,
  updateDoc,
  DocumentSnapshot,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db } from './firebase';

// Types for Firestore data structure (matching actual structure)
export interface FirestoreNovel {
  novel_id: string;
  title: string;
  author: string;
  summary?: string;
  novel_cover?: string;
  genres?: string[];
  sections?: FirestoreSection[];
  visible?: boolean; // Chỉ novel có visible=true mới hiển thị trên web/API (admin bật trong trang admin)
}

export interface FirestoreSection {
  sect_id: string;
  sect_index: number;
  sect_title: string;
  volume_cover?: string;
  chapters?: FirestoreChapter[];
}

export interface FirestoreChapter {
  chapter_id: number;
  chapter_name: string;
  chapter_link?: string;
  notes?: string;
  hasNext?: boolean;
  hash?: string;
}

export interface FirestoreChapterContent {
  type: 'text' | 'image';
  data: string;
}

// Fetch novels with optional limit (chỉ trả về novel có visible=true, trừ khi includeHidden=true cho admin)
export async function fetchNovels(limitCount?: number, includeHidden: boolean = false): Promise<FirestoreNovel[]> {
  try {
    const novelsRef = collection(db, 'novels');
    const querySnapshot = includeHidden
      ? await getDocs(limitCount && limitCount > 0 ? query(novelsRef, limit(limitCount)) : novelsRef)
      : await getDocs(
          limitCount && limitCount > 0
            ? query(novelsRef, where('visible', '==', true), limit(limitCount))
            : query(novelsRef, where('visible', '==', true))
        );
    const novels: FirestoreNovel[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      novels.push({ novel_id: docSnap.id, ...data } as FirestoreNovel);
    });
    
    return novels;
  } catch (error) {
    throw error;
  }
}

// Fetch novels with pagination (chỉ visible=true, trừ khi includeHidden cho admin)
export async function fetchNovelsPaginated(
  page: number = 1, 
  pageSize: number = 10, 
  lastDoc?: QueryDocumentSnapshot,
  includeHidden: boolean = false
): Promise<{ novels: FirestoreNovel[], totalCount: number, lastDoc?: QueryDocumentSnapshot }> {
  try {
    const novelsRef = collection(db, 'novels');
    
    const baseConstraints = includeHidden
      ? [orderBy('title')]
      : [where('visible', '==', true), orderBy('title')];
    
    const countSnapshot = await getDocs(
      includeHidden ? novelsRef : query(novelsRef, where('visible', '==', true))
    );
    const totalCount = countSnapshot.size;
    
    let q = query(novelsRef, ...baseConstraints, limit(pageSize));
    if (lastDoc) {
      q = query(novelsRef, ...baseConstraints, startAfter(lastDoc), limit(pageSize));
    }
    
    const querySnapshot = await getDocs(q);
    
    const novels: FirestoreNovel[] = [];
    let newLastDoc: QueryDocumentSnapshot | undefined;
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      novels.push({
        novel_id: doc.id,
        ...data
      } as FirestoreNovel);
      newLastDoc = doc;
    });
    
    
    return {
      novels,
      totalCount,
      lastDoc: newLastDoc
    };
  } catch (error) {
    throw error;
  }
}

// Get novel detail with sections and chapters (includeHidden=true cho admin xem novel ẩn)
export async function getNovelDetail(novelId: string, includeHidden: boolean = false): Promise<FirestoreNovel | null> {
  try {
    const novelRef = doc(db, 'novels', novelId);
    const novelSnap = await getDoc(novelRef);
    
    if (!novelSnap.exists()) {
      return null;
    }
    
    const novelData = novelSnap.data() as FirestoreNovel;
    if (!includeHidden && novelData.visible !== true) {
      return null;
    }
    
    // Get sections for this novel (subcollection)
    const sectionsRef = collection(novelRef, 'sections');
    const sectionsQuery = query(sectionsRef, orderBy('sect_index', 'asc'));
    const sectionsSnapshot = await getDocs(sectionsQuery);
    
    const sections: FirestoreSection[] = [];
    
    for (const sectionDoc of sectionsSnapshot.docs) {
      const sectionData = sectionDoc.data() as FirestoreSection;
      
      // Get chapters from subcollection
      const chaptersRef = collection(sectionDoc.ref, 'chapters');
      const chaptersSnapshot = await getDocs(chaptersRef);
      
      const chapters: FirestoreChapter[] = [];
      chaptersSnapshot.forEach((chapterDoc) => {
        const chapterData = chapterDoc.data() as FirestoreChapter;
        chapters.push({
          ...chapterData,
          chapter_id: parseInt(chapterDoc.id) || 0 // Use document ID as chapter_id
        });
      });
      
      // Sort chapters by their document ID (which appears to be numeric)
      chapters.sort((a, b) => a.chapter_id - b.chapter_id);
      
      sections.push({
        ...sectionData,
        sect_id: sectionDoc.id,
        chapters
      });
    }
    
    return {
      ...novelData,
      novel_id: novelId,
      sections
    };
  } catch (error) {
    return null;
  }
}

// Get chapter detail with content
export async function getChapterDetail(chapterId: string, novelId: string, sectionId: string): Promise<any | null> {
  try {
    // Get chapter from subcollection
    const novelRef = doc(db, 'novels', novelId);
    const sectionRef = doc(novelRef, 'sections', sectionId);
    const chapterRef = doc(sectionRef, 'chapters', chapterId);
    const chapterSnap = await getDoc(chapterRef);
    
    if (!chapterSnap.exists()) {
      return null;
    }
    
    const chapterData = chapterSnap.data();
    
    // Get chapter content from Backblaze B2 using hash
    let content: FirestoreChapterContent[] = [];
    if (chapterData.hash) {
      try {
        // Import backblazeService dynamically to avoid circular imports
        const { backblazeService } = await import('./backblazeService');
        
        // Get content URL from Backblaze B2
        const contentUrl = await backblazeService.getContentUrl(chapterData.hash, 3600);
        if (contentUrl) {
          const contentResponse = await fetch(contentUrl);
          if (contentResponse.ok) {
            const contentText = await contentResponse.text();
            // Parse content format: "t:text" or "i:image_path"
            const lines = contentText.split('\n');
            content = lines.map(line => {
              const trimmedLine = line.trim();
              if (trimmedLine.startsWith('t:')) {
                return { type: 'text' as const, data: trimmedLine.substring(2) };
              } else if (trimmedLine.startsWith('i:')) {
                return { type: 'image' as const, data: trimmedLine.substring(2) };
              }
              return { type: 'text' as const, data: trimmedLine };
            }).filter(item => item.data.length > 0);
          }
        }
      } catch (error) {
        // Failed to fetch chapter content
      }
    }
    
    // Get previous and next chapter IDs
    const chaptersRef = collection(sectionRef, 'chapters');
    const chaptersSnapshot = await getDocs(chaptersRef);
    
    let prevId = null, nextId = null;
    const chapters = chaptersSnapshot.docs.map(doc => ({
      id: doc.id,
      chapter_id: parseInt(doc.id) || 0
    })).sort((a, b) => a.chapter_id - b.chapter_id);
    
    const currentIndex = chapters.findIndex(ch => ch.id === chapterId);
    
    if (currentIndex > 0) {
      prevId = chapters[currentIndex - 1].id;
    }
    if (currentIndex < chapters.length - 1) {
      nextId = chapters[currentIndex + 1].id;
    }
    
    return {
      ...chapterData,
      chapter_id: parseInt(chapterId) || 0,
      content,
      prevId,
      nextId,
      sectionId
    };
  } catch (error) {
    return null;
  }
}

// Search novels (chỉ visible=true, trừ khi includeHidden cho admin)
export async function searchNovels(keyword: string, limitCount: number = 10, includeHidden: boolean = false): Promise<FirestoreNovel[]> {
  try {
    const novelsRef = collection(db, 'novels');
    const querySnapshot = includeHidden
      ? await getDocs(novelsRef)
      : await getDocs(query(novelsRef, where('visible', '==', true)));
    
    const novels: FirestoreNovel[] = [];
    const searchTerm = keyword.toLowerCase();
    
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as FirestoreNovel;
      const title = data.title?.toLowerCase() || '';
      const author = data.author?.toLowerCase() || '';
      
      if (title.includes(searchTerm) || author.includes(searchTerm)) {
        novels.push({ ...data, novel_id: docSnap.id });
      }
    });
    
    return novels.slice(0, limitCount);
  } catch (error) {
    return [];
  }
}

// Get popular novels - chỉ visible=true
export async function getPopularNovels(limitCount: number = 20): Promise<FirestoreNovel[]> {
  try {
    const novelsRef = collection(db, 'novels');
    const querySnapshot = await getDocs(query(novelsRef, where('visible', '==', true)));
    
    const novels: FirestoreNovel[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      novels.push({
        novel_id: doc.id,
        ...data
      } as FirestoreNovel);
    });
    
    // Shuffle and limit for now (can be improved with actual popularity metrics)
    const shuffled = novels.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limitCount);
  } catch (error) {
    return [];
  }
}

// Get top rated novels - chỉ visible=true
export async function getTopRatedNovels(limitCount: number = 20): Promise<FirestoreNovel[]> {
  try {
    const novelsRef = collection(db, 'novels');
    const querySnapshot = await getDocs(query(novelsRef, where('visible', '==', true)));
    
    const novels: FirestoreNovel[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      novels.push({
        novel_id: doc.id,
        ...data
      } as FirestoreNovel);
    });
    
    // Shuffle and limit for now (can be improved with actual rating metrics)
    const shuffled = novels.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limitCount);
  } catch (error) {
    return [];
  }
}

// Get recent novels - chỉ visible=true
export async function getRecentNovels(limitCount: number = 20): Promise<FirestoreNovel[]> {
  try {
    const novelsRef = collection(db, 'novels');
    const querySnapshot = await getDocs(query(novelsRef, where('visible', '==', true)));
    
    const novels: FirestoreNovel[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      novels.push({
        novel_id: doc.id,
        ...data
      } as FirestoreNovel);
    });
    
    // Shuffle and limit for now (can be improved with actual date sorting)
    const shuffled = novels.sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limitCount);
  } catch (error) {
    return [];
  }
}

// Delete novel and all nested data (sections, chapters)
export async function deleteNovel(novelId: string): Promise<void> {
  const novelRef = doc(db, 'novels', novelId);
  const novelSnap = await getDoc(novelRef);
  
  if (!novelSnap.exists()) {
    throw new Error('Không tìm thấy truyện');
  }
  
  // Get all sections
  const sectionsRef = collection(novelRef, 'sections');
  const sectionsSnapshot = await getDocs(sectionsRef);
  
  // Delete all chapters in each section, then delete the section
  for (const sectionDoc of sectionsSnapshot.docs) {
    const chaptersRef = collection(sectionDoc.ref, 'chapters');
    const chaptersSnapshot = await getDocs(chaptersRef);
    
    for (const chapterDoc of chaptersSnapshot.docs) {
      await deleteDoc(chapterDoc.ref);
    }
    
    await deleteDoc(sectionDoc.ref);
  }
  
  // Delete the novel document
  await deleteDoc(novelRef);
}

// Cập nhật visibility của novel (admin only - kiểm tra ở Firestore rules)
export async function updateNovelVisibility(novelId: string, visible: boolean): Promise<void> {
  const novelRef = doc(db, 'novels', novelId);
  const novelSnap = await getDoc(novelRef);
  
  if (!novelSnap.exists()) {
    throw new Error('Không tìm thấy truyện');
  }
  
  await updateDoc(novelRef, { visible });
}
