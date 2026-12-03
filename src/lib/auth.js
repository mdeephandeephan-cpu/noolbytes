import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_COOKIE_NAME = 'noolbytes_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSessionSecret() {
  const secret =
    process.env.SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET;
  if (secret) return secret;

  // Fallback dev-only deterministic secret derived from process env so build/dev does not crash
  const seed = `${process.env.DB_PASSWORD || 'local'}:${process.env.SMTP_PASS || 'dev'}:noolbytes`;
  return crypto.createHash('sha256').update(seed).digest('hex');
}

// ==========================================
// PASSWORD HASHING (scrypt + timingSafeEqual)
// ==========================================
export function hashPassword(password) {
  const clean = String(password || '').trim();
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(clean, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function isHashedPassword(stored) {
  return typeof stored === 'string' && stored.startsWith('scrypt$');
}

export function verifyPassword(plainPassword, storedPassword) {
  if (!plainPassword || !storedPassword) return false;
  const cleanPlain = String(plainPassword).trim();
  const cleanStored = String(storedPassword).trim();

  if (isHashedPassword(cleanStored)) {
    const parts = cleanStored.split('$');
    if (parts.length !== 3) return false;
    const [, salt, originalHashHex] = parts;
    try {
      const derivedBuf = crypto.scryptSync(cleanPlain, salt, 64);
      const originalBuf = Buffer.from(originalHashHex, 'hex');
      if (derivedBuf.length !== originalBuf.length) return false;
      return crypto.timingSafeEqual(derivedBuf, originalBuf);
    } catch {
      return false;
    }
  }

  // Legacy plaintext fallback for smooth migration of existing seeded users
  const a = Buffer.from(cleanPlain, 'utf8');
  const b = Buffer.from(cleanStored, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ==========================================
// SIGNED SESSION TOKENS (HMAC-SHA256)
// ==========================================
export function signSessionToken(user) {
  const payload = {
    id: user.id,
    email: (user.email || '').toLowerCase(),
    name: user.name || '',
    role: user.role || 'student',
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || !payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(response, user) {
  const token = signSessionToken(user);
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS
  });
  return response;
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0
  });
  return response;
}

export function getSessionUser(request = null) {
  try {
    let rawToken = null;
    if (request && request.cookies && typeof request.cookies.get === 'function') {
      rawToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
    }
    if (!rawToken) {
      const cookieStore = cookies();
      rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    }
    return verifySessionToken(rawToken);
  } catch {
    return null;
  }
}

export function requireAuth(request = null) {
  const sessionUser = getSessionUser(request);
  if (!sessionUser) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Authentication required. Please sign in.' },
        { status: 401 }
      )
    };
  }
  return { authorized: true, user: sessionUser };
}

export function requireAdmin(request = null) {
  const sessionUser = getSessionUser(request);
  if (!sessionUser) {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Unauthorized: Administrator sign-in required.' },
        { status: 401 }
      )
    };
  }
  if (sessionUser.role !== 'admin') {
    return {
      authorized: false,
      response: NextResponse.json(
        { success: false, error: 'Forbidden: Administrator role required.' },
        { status: 403 }
      )
    };
  }
  return { authorized: true, user: sessionUser };
}

// ==========================================
// SANITIZATION HELPERS
// ==========================================
export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeHttpUrl(url) {
  if (!url || typeof url !== 'string') return '#';
  const trimmed = url.trim();
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProto);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}
