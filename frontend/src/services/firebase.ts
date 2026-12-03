import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type QuerySnapshot,
} from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyCH27pnPaLohmkEc0-2kgW_KZ4ftFtHJC4',
  authDomain: 'pomopets-ede86.firebaseapp.com',
  projectId: 'pomopets-ede86',
  storageBucket: 'pomopets-ede86.firebasestorage.app',
  messagingSenderId: '1022096395110',
  appId: '1:1022096395110:web:b54b4ef5a579d6d7add6a7',
  measurementId: 'G-ZC69ZPG3F5',
};

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);

export type TournamentPlayer = {
  id: string;
  name: string;
  petName: string;
  level: number;
  totalXp: number;
  minutesStudied: number;
  streak: number;
  photoUrl?: string;
  updatedAt?: any;
};

export type SecureAuthUser = {
  uid: string;
  email: string;
  displayName: string;
};

export type AuthActionResult = {
  ok: boolean;
  user?: SecureAuthUser;
  cloudState?: Record<string, any> | null;
  error?: string;
};

let failedAttempts = 0;
let lockoutUntil = 0;

export function sanitizeDisplayName(raw: string): string {
  return raw
    .replace(/[<>"'`\\]/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, 24);
}

export function sanitizeEmail(raw: string): string {
  return raw.trim().toLowerCase().slice(0, 120);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function getPasswordStrength(password: string): {
  valid: boolean;
  score: 0 | 1 | 2 | 3;
  label: string;
} {
  if (password.length < 6) {
    return { valid: false, score: 0, label: 'Mínimo 6 caracteres' };
  }
  let score = 1;
  if (password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password)) {
    score = 2;
  }
  if (password.length >= 10 && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password)) {
    score = 3;
  }
  const labels: Record<number, string> = {
    1: 'Aceptable',
    2: 'Segura',
    3: 'Muy segura',
  };
  return { valid: true, score: score as 1 | 2 | 3, label: labels[score] };
}

function simpleFallbackHash(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function randomHex(bytesLen: number): string {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const arr = new Uint8Array(bytesLen);
    globalThis.crypto.getRandomValues(arr);
    return Array.from(arr)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let out = '';
  for (let i = 0; i < bytesLen; i++) {
    out += Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, '0');
  }
  return out;
}

async function deriveSecureHash(password: string, saltHex: string): Promise<string> {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    globalThis.crypto.subtle &&
    typeof TextEncoder !== 'undefined'
  ) {
    const enc = new TextEncoder();
    const keyMaterial = await globalThis.crypto.subtle.importKey(
      'raw',
      enc.encode(password),
      { name: 'PBKDF2' },
      false,
      ['deriveBits']
    );
    const derived = await globalThis.crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: enc.encode(saltHex),
        iterations: 60000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(derived))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  let acc = `${saltHex}:${password}`;
  for (let i = 0; i < 4096; i++) {
    acc = simpleFallbackHash(`${acc}:${i}:${saltHex}`);
  }
  return acc;
}

function emailDocKey(emailNorm: string): string {
  return `acct_${simpleFallbackHash(emailNorm)}_${emailNorm.replace(/[^a-z0-9]/g, '_')}`.slice(0, 96);
}

function sanitizeCloudState(raw: Record<string, any> | null | undefined): Record<string, any> | null {
  if (!raw || typeof raw !== 'object') return null;
  const safe: Record<string, any> = {};
  if (typeof raw.playerId === 'string') safe.playerId = raw.playerId.slice(0, 64);
  if (typeof raw.playerName === 'string') safe.playerName = sanitizeDisplayName(raw.playerName);
  if (typeof raw.petName === 'string') safe.petName = sanitizeDisplayName(raw.petName).slice(0, 18);
  if (typeof raw.photoUrl === 'string' && raw.photoUrl.length <= 80000) safe.photoUrl = raw.photoUrl;
  if (typeof raw.coins === 'number' && Number.isFinite(raw.coins)) safe.coins = Math.max(0, Math.min(999999, Math.floor(raw.coins)));
  if (typeof raw.totalXp === 'number' && Number.isFinite(raw.totalXp)) safe.totalXp = Math.max(0, Math.min(9999999, Math.floor(raw.totalXp)));
  if (typeof raw.streak === 'number' && Number.isFinite(raw.streak)) safe.streak = Math.max(0, Math.min(9999, Math.floor(raw.streak)));
  if (typeof raw.pomodoroMinutes === 'number' && Number.isFinite(raw.pomodoroMinutes)) {
    safe.pomodoroMinutes = Math.max(5, Math.min(90, Math.floor(raw.pomodoroMinutes)));
  }
  if (typeof raw.breakMinutes === 'number' && Number.isFinite(raw.breakMinutes)) {
    safe.breakMinutes = Math.max(2, Math.min(30, Math.floor(raw.breakMinutes)));
  }
  if (typeof raw.minutesStudiedTotal === 'number' && Number.isFinite(raw.minutesStudiedTotal)) {
    safe.minutesStudiedTotal = Math.max(0, Math.min(9999999, Math.floor(raw.minutesStudiedTotal)));
  }
  if (typeof raw.hunger === 'number' && Number.isFinite(raw.hunger)) safe.hunger = Math.max(0, Math.min(100, Math.round(raw.hunger)));
  if (typeof raw.happiness === 'number' && Number.isFinite(raw.happiness)) safe.happiness = Math.max(0, Math.min(100, Math.round(raw.happiness)));
  if (Array.isArray(raw.tasks)) {
    safe.tasks = raw.tasks.slice(0, 40).map((t: any, idx: number) => ({
      id: typeof t?.id === 'string' ? t.id.slice(0, 40) : `task_${idx}`,
      text: typeof t?.text === 'string' ? sanitizeDisplayName(t.text).slice(0, 60) || t.text.slice(0, 60) : '',
      done: Boolean(t?.done),
    })).filter((t: any) => t.text.length > 0);
  }
  if (raw.studyPlan && typeof raw.studyPlan === 'object') {
    safe.studyPlan = raw.studyPlan;
  }
  if (raw.equippedAccessories && typeof raw.equippedAccessories === 'object') {
    safe.equippedAccessories = raw.equippedAccessories;
  }
  if (Array.isArray(raw.ownedAccessories)) {
    safe.ownedAccessories = raw.ownedAccessories;
  }
  if (raw.inventory && typeof raw.inventory === 'object') {
    safe.inventory = raw.inventory;
  }
  return safe;
}

export async function saveCloudUserState(uid: string, statePayload: Record<string, any>): Promise<boolean> {
  try {
    if (!uid) return false;
    const clean = sanitizeCloudState(statePayload);
    if (!clean) return false;
    await setDoc(
      doc(db, 'user_profiles', uid),
      {
        ...clean,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function loadCloudUserState(uid: string): Promise<Record<string, any> | null> {
  try {
    if (!uid) return null;
    const snap = await getDoc(doc(db, 'user_profiles', uid));
    if (snap.exists()) {
      return sanitizeCloudState(snap.data());
    }
    const lbSnap = await getDoc(doc(db, 'leaderboard', uid));
    if (lbSnap.exists()) {
      const d = lbSnap.data();
      return sanitizeCloudState({
        playerId: uid,
        playerName: d.name,
        petName: d.petName,
        totalXp: d.totalXp,
        minutesStudiedTotal: d.minutesStudied,
        streak: d.streak,
        photoUrl: d.photoUrl,
      });
    }
    return null;
  } catch {
    return null;
  }
}

function mapFirebaseAuthError(code: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este correo ya tiene una cuenta registrada. Inicia sesión.';
    case 'auth/invalid-email':
      return 'Ingresa un correo electrónico válido.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos. Espera unos segundos e intenta de nuevo.';
    default:
      return 'No se pudo completar la autenticación. Verifica tu conexión.';
  }
}

export async function registerSecureAccount(params: {
  email: string;
  password: string;
  displayName: string;
  initialState?: Record<string, any>;
}): Promise<AuthActionResult> {
  const emailNorm = sanitizeEmail(params.email);
  const cleanName = sanitizeDisplayName(params.displayName) || 'Estudiante';

  if (!isValidEmail(emailNorm)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }
  const strength = getPasswordStrength(params.password);
  if (!strength.valid) {
    return { ok: false, error: 'La contraseña debe tener al menos 6 caracteres.' };
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, emailNorm, params.password);
    try {
      await updateProfile(cred.user, { displayName: cleanName });
    } catch {}
    const user: SecureAuthUser = {
      uid: cred.user.uid,
      email: emailNorm,
      displayName: cleanName,
    };
    if (params.initialState) {
      await saveCloudUserState(user.uid, {
        ...params.initialState,
        playerId: user.uid,
        playerName: cleanName,
      });
    }
    return { ok: true, user };
  } catch (err: any) {
    const code = err?.code || '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found' || code === 'auth/admin-restricted-operation') {
      try {
        const key = emailDocKey(emailNorm);
        const acctRef = doc(db, 'user_accounts', key);
        const existing = await getDoc(acctRef);
        if (existing.exists()) {
          return { ok: false, error: 'Este correo ya tiene una cuenta registrada. Inicia sesión.' };
        }
        const salt = randomHex(16);
        const passwordHash = await deriveSecureHash(params.password, salt);
        const uid = `usr_${randomHex(10)}`;
        await setDoc(acctRef, {
          uid,
          email: emailNorm,
          displayName: cleanName,
          salt,
          passwordHash,
          scheme: 'PBKDF2-SHA256',
          createdAt: serverTimestamp(),
        });
        const user: SecureAuthUser = { uid, email: emailNorm, displayName: cleanName };
        if (params.initialState) {
          await saveCloudUserState(uid, {
            ...params.initialState,
            playerId: uid,
            playerName: cleanName,
          });
        }
        return { ok: true, user };
      } catch {
        return { ok: false, error: 'No se pudo registrar la cuenta en la nube. Revisa tu conexión.' };
      }
    }
    return { ok: false, error: mapFirebaseAuthError(code) };
  }
}

export async function signInSecureAccount(params: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  if (Date.now() < lockoutUntil) {
    const secs = Math.ceil((lockoutUntil - Date.now()) / 1000);
    return { ok: false, error: `Protección activa: espera ${secs}s antes de volver a intentar.` };
  }

  const emailNorm = sanitizeEmail(params.email);
  if (!isValidEmail(emailNorm)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }
  if (!params.password) {
    return { ok: false, error: 'Ingresa tu contraseña.' };
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, emailNorm, params.password);
    failedAttempts = 0;
    const cloudState = await loadCloudUserState(cred.user.uid);
    const user: SecureAuthUser = {
      uid: cred.user.uid,
      email: emailNorm,
      displayName: sanitizeDisplayName(cred.user.displayName || cloudState?.playerName || 'Jugador'),
    };
    return { ok: true, user, cloudState };
  } catch (err: any) {
    const code = err?.code || '';
    if (
      code === 'auth/operation-not-allowed' ||
      code === 'auth/configuration-not-found' ||
      code === 'auth/user-not-found' ||
      code === 'auth/invalid-credential'
    ) {
      try {
        const key = emailDocKey(emailNorm);
        const snap = await getDoc(doc(db, 'user_accounts', key));
        if (snap.exists()) {
          const data = snap.data();
          const computed = await deriveSecureHash(params.password, String(data.salt || ''));
          if (computed === data.passwordHash) {
            failedAttempts = 0;
            const uid = String(data.uid);
            const cloudState = await loadCloudUserState(uid);
            const user: SecureAuthUser = {
              uid,
              email: emailNorm,
              displayName: sanitizeDisplayName(data.displayName || cloudState?.playerName || 'Jugador'),
            };
            return { ok: true, user, cloudState };
          }
        }
      } catch {}
    }

    failedAttempts += 1;
    if (failedAttempts >= 5) {
      lockoutUntil = Date.now() + 30000;
      failedAttempts = 0;
    }
    return { ok: false, error: mapFirebaseAuthError(code || 'auth/invalid-credential') };
  }
}

export async function signOutSecureAccount(): Promise<void> {
  try {
    await signOut(auth);
  } catch {}
}

function parseAndSortLeaderboard(snapshot: QuerySnapshot, criteria: 'xp' | 'hours'): TournamentPlayer[] {
  const players: TournamentPlayer[] = [];
  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    players.push({
      id: docSnap.id,
      name: data.name ?? 'Jugador',
      petName: data.petName ?? 'Mascota',
      level: Number(data.level ?? 1),
      totalXp: Number(data.totalXp ?? 0),
      minutesStudied: Number(data.minutesStudied ?? 0),
      streak: Number(data.streak ?? 0),
      photoUrl: data.photoUrl || '',
    });
  });

  players.sort((a, b) =>
    criteria === 'xp' ? b.totalXp - a.totalXp : b.minutesStudied - a.minutesStudied
  );

  return players;
}

export async function syncPlayerScore(player: TournamentPlayer): Promise<boolean> {
  try {
    if (!player.id) return false;
    const playerRef = doc(db, 'leaderboard', player.id);
    await setDoc(
      playerRef,
      {
        name: sanitizeDisplayName(player.name || '') || 'Jugador',
        petName: sanitizeDisplayName(player.petName || '') || 'Cornolín',
        level: Math.max(1, Number(player.level || 1)),
        totalXp: Math.max(0, Number(player.totalXp || 0)),
        minutesStudied: Math.max(0, Number(player.minutesStudied || 0)),
        streak: Math.max(0, Number(player.streak || 0)),
        photoUrl: player.photoUrl || '',
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch {
    return false;
  }
}

export async function fetchLeaderboard(
  criteria: 'xp' | 'hours' = 'xp'
): Promise<TournamentPlayer[]> {
  try {
    const snapshot = await getDocs(collection(db, 'leaderboard'));
    return parseAndSortLeaderboard(snapshot, criteria);
  } catch {
    return [];
  }
}

export function subscribeToLeaderboard(
  criteria: 'xp' | 'hours',
  callback: (players: TournamentPlayer[]) => void
): () => void {
  try {
    const colRef = collection(db, 'leaderboard');
    return onSnapshot(
      colRef,
      (snapshot) => {
        callback(parseAndSortLeaderboard(snapshot, criteria));
      },
      () => {}
    );
  } catch {
    return () => {};
  }
}
