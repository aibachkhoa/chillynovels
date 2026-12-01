import { NextRequest, NextResponse } from 'next/server';
import { cachedFirestoreService } from '@/app/lib/cachedFirestoreService';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getFirestore, Firestore, collection, getDocs } from 'firebase/firestore';

// Firebase configuration from environment variables (same as firebase.ts)
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase Web SDK
let app: FirebaseApp | null = null;
let db: Firestore | null = null;

function getFirestoreDb(): Firestore | null {
  try {
    // Validate Firebase configuration
    if (!firebaseConfig.apiKey || !firebaseConfig.authDomain || !firebaseConfig.projectId) {
      console.error('Firebase configuration is incomplete. Please check your environment variables.');
      return null;
    }

    // Check if app is already initialized
    const apps = getApps();
    if (apps.length > 0) {
      app = apps[0];
    } else {
      // Initialize Firebase
      app = initializeApp(firebaseConfig);
    }
    
    // Get Firestore instance
    if (!db) {
      db = getFirestore(app);
    }
    
    return db;
  } catch (error) {
    console.error('Error initializing Firebase:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  
  // Parse query parameters
  const includeCount = searchParams.get('includeCount') !== 'false'; // Default true
  const limit = parseInt(searchParams.get('limit') || '0'); // 0 means no limit
  const fromCollection = searchParams.get('fromCollection') === 'true'; // Get from genres collection

  try {
    let genresArray: any[] = [];
    let totalNovels = 0;

    if (fromCollection) {
      // Get genres from 'genres' collection using Firebase Web SDK
      const firestoreDb = getFirestoreDb();
      
      if (!firestoreDb) {
        throw new Error('Failed to initialize Firestore');
      }
      
      const genresRef = collection(firestoreDb, 'genres');
      const genresSnapshot = await getDocs(genresRef);
      
      genresArray = [];
      
      genresSnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const docId = docSnap.id;
        
        // Skip _summary document
        if (docId === '_summary') return;
        
        genresArray.push({
          name: data.name || docId,
          count: includeCount ? (data.count || 0) : undefined,
          novel_ids: data.novel_ids || [],
          slug: (data.name || docId).toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'),
          displayName: data.name || docId,
          icon: getGenreIcon(data.name || docId)
        });
        
        totalNovels += (data.novel_ids?.length || 0);
      });

      // Sort by count (descending) then by name
      genresArray.sort((a, b) => {
        if (includeCount && a.count !== b.count) {
          return (b.count || 0) - (a.count || 0);
        }
        return a.name.localeCompare(b.name);
      });
      
      console.log(`✅ Loaded ${genresArray.length} genres from Firestore collection`);
    } else {
      // Fallback: Get all novels to extract genres (backward compatibility)
      const allNovels = await cachedFirestoreService.getNovels('all_novels', true);
      
      if (!allNovels || allNovels.length === 0) {
        return NextResponse.json({
          success: true,
          genres: [],
          statistics: {
            totalGenres: 0,
            totalNovels: 0
          },
          source: 'api_genres'
        });
      }

      // Extract and count genres
      const genreMap = new Map<string, number>();
      
      allNovels.forEach(novel => {
        if (novel.genres && Array.isArray(novel.genres)) {
          novel.genres.forEach(genre => {
            if (genre && typeof genre === 'string') {
              const normalizedGenre = genre.trim();
              if (normalizedGenre) {
                genreMap.set(normalizedGenre, (genreMap.get(normalizedGenre) || 0) + 1);
              }
            }
          });
        }
      });

      // Convert to array
      genresArray = Array.from(genreMap.entries()).map(([name, count]) => ({
        name,
        count: includeCount ? count : undefined,
        slug: name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-'),
        displayName: name,
        icon: getGenreIcon(name)
      }));

      // Sort by count (descending) then by name
      genresArray.sort((a, b) => {
        if (includeCount && a.count !== b.count) {
          return (b.count || 0) - (a.count || 0);
        }
        return a.name.localeCompare(b.name);
      });

      totalNovels = allNovels.length;
    }

    // Apply limit if specified
    if (limit > 0) {
      genresArray = genresArray.slice(0, limit);
    }

    // Create genre categories for mobile UI
    const popularGenres = genresArray.slice(0, 8); // Top 8 for mobile
    const allGenresGrouped = groupGenresByLetter(genresArray);

    return NextResponse.json({
      success: true,
      genres: genresArray,
      popular: popularGenres,
      grouped: allGenresGrouped,
      statistics: {
        totalGenres: genresArray.length,
        totalNovels: totalNovels,
        averageGenresPerNovel: totalNovels > 0 && genresArray.length > 0
          ? Math.round((totalNovels / genresArray.length) * 100) / 100
          : 0
      },
      meta: {
        type: 'genres-list',
        includeCount,
        limit: limit || 'unlimited',
        fromCollection,
        generatedAt: new Date().toISOString()
      },
      cached: true,
      source: fromCollection ? 'api_genres_collection' : 'api_genres'
    });

  } catch (error) {
    console.error('Error fetching genres:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch genres',
      genres: [],
      statistics: {
        totalGenres: 0,
        totalNovels: 0
      }
    }, { status: 500 });
  }
}

// Helper function to get icon for genre
function getGenreIcon(genreName: string): string {
  const genre = genreName.toLowerCase();
  
  if (genre.includes('romance') || genre.includes('lãng mạn')) return '💕';
  if (genre.includes('action') || genre.includes('hành động')) return '⚔️';
  if (genre.includes('fantasy') || genre.includes('fantasy')) return '🧙‍♂️';
  if (genre.includes('mystery') || genre.includes('bí ẩn')) return '🔍';
  if (genre.includes('horror') || genre.includes('kinh dị')) return '👻';
  if (genre.includes('comedy') || genre.includes('hài hước')) return '😄';
  if (genre.includes('drama') || genre.includes('chính kịch')) return '🎭';
  if (genre.includes('adventure') || genre.includes('phiêu lưu')) return '🗺️';
  if (genre.includes('sci-fi') || genre.includes('khoa học')) return '🚀';
  if (genre.includes('historical') || genre.includes('lịch sử')) return '🏛️';
  
  return '📚'; // Default icon
}

// Helper function to group genres by first letter
function groupGenresByLetter(genres: any[]): { [key: string]: any[] } {
  const grouped: { [key: string]: any[] } = {};
  
  genres.forEach(genre => {
    const firstLetter = genre.name.charAt(0).toUpperCase();
    if (!grouped[firstLetter]) {
      grouped[firstLetter] = [];
    }
    grouped[firstLetter].push(genre);
  });
  
  return grouped;
}