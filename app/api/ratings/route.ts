import { NextRequest, NextResponse } from 'next/server';
import { FieldValue, type Firestore, type Transaction } from 'firebase-admin/firestore';
import { adminDb, verifyUser } from '@/app/lib/firebaseAdmin';

export const runtime = 'nodejs';

const NOVEL_ID_RE = /^[A-Za-z0-9_-]{1,200}$/;
const MAX_COMMENT = 500;

type Distribution = { 1: number; 2: number; 3: number; 4: number; 5: number };

/**
 * Recompute ratingStats/{novelId} from all ratings of the novel, applying the pending
 * change for `ratingId` (new value, or null when deleting). Runs inside the transaction,
 * so stats always match the ratings collection and can't be forged by clients.
 */
async function writeStats(
  db: Firestore,
  tx: Transaction,
  novelId: string,
  ratingId: string,
  newValue: number | null
) {
  const snap = await tx.get(db.collection('ratings').where('novelId', '==', novelId).select('rating'));
  const distribution: Distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let total = 0;
  let sum = 0;
  const add = (v: unknown) => {
    if (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5) {
      distribution[v as keyof Distribution]++;
      total++;
      sum += v;
    }
  };
  for (const d of snap.docs) {
    if (d.id !== ratingId) add(d.get('rating'));
  }
  if (newValue !== null) add(newValue);

  tx.set(
    db.collection('ratingStats').doc(novelId),
    {
      novelId,
      averageRating: total > 0 ? sum / total : 0,
      totalRatings: total,
      ratingDistribution: distribution,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}

async function authorize(request: NextRequest) {
  const uid = await verifyUser(request.headers.get('authorization'));
  if (!uid) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  return { uid };
}

// Submit or update the caller's rating for a novel
export async function POST(request: NextRequest) {
  try {
    const auth = await authorize(request);
    if ('error' in auth) return auth.error;
    const { uid } = auth;

    const body = await request.json().catch(() => null);
    const novelId = body?.novelId;
    const rating = body?.rating;
    const comment = typeof body?.comment === 'string' ? body.comment.trim() : '';

    if (typeof novelId !== 'string' || !NOVEL_ID_RE.test(novelId)) {
      return NextResponse.json({ error: 'Invalid novelId' }, { status: 400 });
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be an integer between 1 and 5' }, { status: 400 });
    }
    if (comment.length > MAX_COMMENT) {
      return NextResponse.json({ error: 'Comment must be less than 500 characters' }, { status: 400 });
    }

    const db = adminDb();
    const ratingId = `${uid}_${novelId}`;
    const ratingRef = db.collection('ratings').doc(ratingId);
    const novelRef = db.collection('novels').doc(novelId);

    await db.runTransaction(async (tx) => {
      const [novelSnap, existing] = await Promise.all([tx.get(novelRef), tx.get(ratingRef)]);
      if (!novelSnap.exists) {
        throw new HttpError(404, 'Novel not found');
      }
      // writeStats reads before writing; all reads in a transaction must precede writes
      await writeStats(db, tx, novelId, ratingId, rating);

      tx.set(ratingRef, {
        userId: uid,
        novelId,
        novelTitle: String(novelSnap.get('title') || ''),
        rating,
        comment,
        updatedAt: FieldValue.serverTimestamp(),
        ...(existing.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
      }, { merge: true });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

// Delete the caller's rating for a novel
export async function DELETE(request: NextRequest) {
  try {
    const auth = await authorize(request);
    if ('error' in auth) return auth.error;
    const { uid } = auth;

    const novelId = new URL(request.url).searchParams.get('novelId');
    if (!novelId || !NOVEL_ID_RE.test(novelId)) {
      return NextResponse.json({ error: 'Invalid novelId' }, { status: 400 });
    }

    const db = adminDb();
    const ratingId = `${uid}_${novelId}`;
    const ratingRef = db.collection('ratings').doc(ratingId);

    await db.runTransaction(async (tx) => {
      const existing = await tx.get(ratingRef);
      if (!existing.exists) return;
      await writeStats(db, tx, novelId, ratingId, null);
      tx.delete(ratingRef);
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorResponse(error);
  }
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function errorResponse(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json({ error: 'Failed to process rating' }, { status: 500 });
}
