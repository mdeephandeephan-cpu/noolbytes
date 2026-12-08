import crypto from 'crypto';
import { query, ensureTableColumns } from '@/lib/db';
import { COURSES } from '@/data/mockData';

export function getRazorpayCredentials() {
  const keyId = (
    process.env.RazorpayAPIKey ||
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ''
  ).trim();
  const keySecret = (
    process.env.RazorpayAPISecret ||
    process.env.RAZORPAY_KEY_SECRET ||
    ''
  ).trim();

  return { keyId, keySecret };
}

export async function ensurePaymentsTable() {
  if (global._noolbytesPaymentsSchemaReady) return;
  try {
    await query(`
      CREATE TABLE IF NOT EXISTS noolbytes_payments (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(128) NOT NULL,
        payment_id VARCHAR(128) NULL,
        signature VARCHAR(255) NULL,
        student_name VARCHAR(255) NOT NULL,
        student_email VARCHAR(191) NOT NULL,
        student_phone VARCHAR(64),
        course_id VARCHAR(64) NOT NULL,
        course_title VARCHAR(255) NOT NULL,
        batch_id VARCHAR(64) DEFAULT '2026-B1',
        amount INT NOT NULL,
        amount_display VARCHAR(64),
        total_course_fee INT DEFAULT 0,
        remaining_balance INT DEFAULT 0,
        payment_type ENUM('FULL', 'PARTIAL', 'INSTALLMENT') DEFAULT 'FULL',
        currency VARCHAR(16) DEFAULT 'INR',
        discount_applied VARCHAR(64) DEFAULT 'None',
        status ENUM('CREATED', 'PAID', 'FAILED') DEFAULT 'CREATED',
        payment_method VARCHAR(64) DEFAULT 'razorpay',
        receipt VARCHAR(128),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        paid_at DATETIME NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    await ensureTableColumns('noolbytes_payments', [
      { name: 'total_course_fee', definition: 'INT DEFAULT 0' },
      { name: 'remaining_balance', definition: 'INT DEFAULT 0' },
      { name: 'payment_type', definition: "ENUM('FULL', 'PARTIAL', 'INSTALLMENT') DEFAULT 'FULL'" }
    ]);
    await ensureTableColumns('noolbytes_enrollments', [
      { name: 'total_fee', definition: 'INT DEFAULT 0' },
      { name: 'paid_amount', definition: 'INT DEFAULT 0' },
      { name: 'balance_amount', definition: 'INT DEFAULT 0' },
      { name: 'payment_status', definition: "ENUM('PAID', 'PARTIAL', 'PENDING') DEFAULT 'PAID'" },
      { name: 'installment_count', definition: 'INT DEFAULT 1' }
    ]);
    global._noolbytesPaymentsSchemaReady = true;
  } catch (err) {
    console.warn('[PAYMENTS] Table ensure warning:', err.message || err);
  }
}

export function parsePriceInr(priceValue) {
  if (typeof priceValue === 'number' && Number.isFinite(priceValue) && priceValue > 0) {
    return Math.round(priceValue);
  }
  const digits = String(priceValue || '').replace(/[^0-9.]/g, '');
  const parsed = Number(digits);
  if (Number.isFinite(parsed) && parsed > 0) {
    return Math.round(parsed);
  }
  return 4999;
}

export async function resolveCourseForPayment(courseId, courseTitle) {
  const cleanId = String(courseId || '').trim().toLowerCase();
  const cleanTitle = String(courseTitle || '').trim().toLowerCase();

  try {
    const rows = await query('SELECT * FROM noolbytes_courses');
    if (Array.isArray(rows) && rows.length > 0) {
      const dbMatch = rows.find((c) => {
        const id = String(c.id || '').toLowerCase();
        const slug = String(c.slug || '').toLowerCase();
        const title = String(c.title || '').toLowerCase();
        return (
          (cleanId && (id === cleanId || slug === cleanId)) ||
          (cleanTitle && title === cleanTitle)
        );
      });
      if (dbMatch) {
        return {
          id: dbMatch.id || dbMatch.slug,
          slug: dbMatch.slug || dbMatch.id,
          title: dbMatch.title,
          price: dbMatch.price || '₹4,999',
          originalPrice: dbMatch.original_price || dbMatch.price || '₹8,999',
          duration: dbMatch.duration || '8 Weeks',
          level: dbMatch.level || 'Beginner',
          mode: dbMatch.mode || 'Live Online'
        };
      }
    }
  } catch (err) {
    console.warn('[PAYMENTS] DB course lookup fallback:', err.message || err);
  }

  const staticMatch = COURSES.find((c) => {
    const id = String(c.id || '').toLowerCase();
    const slug = String(c.slug || '').toLowerCase();
    const title = String(c.title || '').toLowerCase();
    return (
      (cleanId && (id === cleanId || slug === cleanId)) ||
      (cleanTitle && title === cleanTitle)
    );
  });

  if (staticMatch) {
    return staticMatch;
  }

  return {
    id: cleanId || cleanTitle.replace(/[^a-z0-9]+/g, '-') || 'python-programming',
    slug: cleanId || cleanTitle.replace(/[^a-z0-9]+/g, '-') || 'python-programming',
    title: courseTitle || 'Python Programming',
    price: '₹4,999',
    originalPrice: '₹8,999',
    duration: '8 Weeks',
    level: 'Beginner to Advanced',
    mode: 'Live Online'
  };
}

export function verifyRazorpaySignature(orderId, paymentId, signature, keySecret) {
  if (!orderId || !paymentId || !signature || !keySecret) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const sigBuf = Buffer.from(String(signature).trim(), 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
