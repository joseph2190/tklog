/**
 * Firebase Admin SDK configuration.
 *
 * ─── HOW TO SET UP ────────────────────────────────────────────────
 * 1. Go to https://console.firebase.google.com
 * 2. Select your project (or create one)
 * 3. Go to Project Settings → Service Accounts
 * 4. Click "Generate New Private Key" → download the JSON file
 * 5. Copy the ENTIRE JSON content into .env.local:
 *    FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"..."}'
 *
 * ─── FREE TIER NOTE ───────────────────────────────────────────────
 * Firebase Spark (free) plan supports Firestore with limits:
 * - 1 GB stored data, 50K reads/day, 20K writes/day
 * This is MORE than enough for tracking gift data.
 * ────────────────────────────────────────────────────────────────────
 */

import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

let _db: Firestore | null = null;
let _app: App | null = null;
let _initAttempted = false;
let _initError: string | null = null;

/**
 * Lazy-initialize Firebase only when first accessed.
 * Returns null if Firebase is not configured (no service account).
 */
export function getDb(): Firestore | null {
  if (_db) return _db;
  if (_initAttempted) return null; // Already tried and failed

  _initAttempted = true;

  try {
    const envAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    let serviceAccount: Record<string, unknown> | null = null;

    if (envAccount) {
      try {
        serviceAccount = JSON.parse(envAccount);
      } catch {
        _initError = 'FIREBASE_SERVICE_ACCOUNT env var is not valid JSON';
        console.warn('⚠️ ' + _initError);
        return null;
      }
    }

    // Must have a valid service account with at least a "type" field
    if (!serviceAccount || !serviceAccount.type) {
      _initError = 'Firebase service account not configured. Set FIREBASE_SERVICE_ACCOUNT in .env.local';
      console.warn('⚠️ ' + _initError);
      return null;
    }

    _app = getApps().length === 0
      ? initializeApp({ credential: cert(serviceAccount as Parameters<typeof cert>[0]) })
      : getApps()[0];

    _db = getFirestore(_app);
    console.log('✅ Firebase/Firestore initialized successfully');
    return _db;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    _initError = `Firebase init failed: ${message}`;
    console.error('❌ ' + _initError);
    return null;
  }
}

/**
 * Check if Firebase is available and configured.
 */
export function isFirebaseReady(): { ready: boolean; error: string | null } {
  if (_db) return { ready: true, error: null };
  if (_initError) return { ready: false, error: _initError };
  // Try initializing
  const db = getDb();
  return db ? { ready: true, error: null } : { ready: false, error: _initError };
}
