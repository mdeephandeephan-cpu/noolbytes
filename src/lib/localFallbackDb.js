import fs from 'fs';
import os from 'os';
import path from 'path';
import { COURSES, TESTIMONIALS, CERTIFICATES } from '@/data/mockData';
import { hashPassword } from '@/lib/auth';

const DB_FILE_PATH = path.join(os.tmpdir(), 'noolbytes-local-fallback-db.json');

function createInitialData() {
  const adminPasswordHash = hashPassword('admin123');
  const studentPasswordHash = hashPassword('student123');

  return {
    _meta: { nextId: 100 },
    noolbytes_users: [
      {
        id: 'adm_001',
        name: 'Admin Deephan',
        email: 'admin@noolbytes.com',
        password: adminPasswordHash,
        role: 'admin',
        phone: '+91 98400 00001',
        joined_date: 'January 2026',
        created_at: '2026-01-01T00:00:00.000Z'
      },
      {
        id: 'std_001',
        name: 'Priya Sharma',
        email: 'priya@example.com',
        password: studentPasswordHash,
        role: 'student',
        phone: '+91 98400 12345',
        joined_date: 'February 2026',
        created_at: '2026-02-01T00:00:00.000Z'
      }
    ],
    noolbytes_courses: COURSES.map((c, idx) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      level: c.level,
      duration: c.duration,
      mode: c.mode || 'Live + Recorded',
      price: c.price,
      original_price: c.originalPrice,
      rating: c.rating || 4.9,
      enrolled_count: c.enrolledCount || 0,
      short_description: c.shortDescription || '',
      badge: c.badge || 'Popular',
      technologies: JSON.stringify(c.technologies || []),
      overview: c.overview || c.shortDescription || '',
      topics: JSON.stringify(c.topics || []),
      curriculum: JSON.stringify(c.curriculum || []),
      projects: JSON.stringify(c.projects || []),
      outcomes: JSON.stringify(c.outcomes || []),
      created_at: new Date(Date.UTC(2026, 0, 1 + idx)).toISOString()
    })),
    noolbytes_batches: [
      {
        id: '2026-B1',
        name: 'Python Mastery — Morning Batch',
        course_id: 'python-programming',
        course_title: 'Python Programming',
        start_date: 'Jan 15, 2026',
        end_date: 'Mar 15, 2026',
        status: 'ACTIVE',
        gmeet_link: '',
        gmeet_expires_at: '',
        created_at: '2026-01-15T00:00:00.000Z'
      },
      {
        id: '2026-B2',
        name: 'Data Science & ML — Weekend Batch',
        course_id: 'data-science-ml',
        course_title: 'Data Science & ML',
        start_date: 'Feb 01, 2026',
        end_date: 'Apr 30, 2026',
        status: 'ACTIVE',
        gmeet_link: '',
        gmeet_expires_at: '',
        created_at: '2026-02-01T00:00:00.000Z'
      }
    ],
    noolbytes_batch_students: [
      {
        id: 1,
        batch_id: '2026-B1',
        student_email: 'priya@example.com',
        student_name: 'Priya Sharma',
        created_at: '2026-02-01T00:00:00.000Z'
      }
    ],
    noolbytes_enrollments: [
      {
        id: 1,
        student_name: 'Priya Sharma',
        student_email: 'priya@example.com',
        student_phone: '+91 98400 12345',
        course_id: 'python-programming',
        course_title: 'Python Programming',
        batch_id: '2026-B1',
        discount_applied: 'None',
        final_price: '₹4,999',
        total_fee: 4999,
        paid_amount: 4999,
        balance_amount: 0,
        payment_status: 'PAID',
        installment_count: 1,
        status: 'ENROLLED',
        created_at: '2026-02-01T00:00:00.000Z'
      }
    ],
    noolbytes_certificates: CERTIFICATES.map((c, idx) => ({
      id: c.certificateId,
      student_name: c.studentName,
      student_email: c.studentEmail || null,
      course_name: c.courseName,
      batch: c.batchName || '2026-B1',
      issue_date: c.issueDate,
      duration: c.duration || '10 Weeks (80 Hours)',
      grade: c.grade || 'Distinction',
      status: c.status || 'ISSUED',
      instructor: c.instructor || 'M. DEEPHAN',
      created_at: new Date(Date.UTC(2026, 1, 1 + idx)).toISOString()
    })),
    noolbytes_testimonials: TESTIMONIALS.map((t, idx) => ({
      id: t.id || idx + 1,
      name: t.name,
      role: t.role,
      course: t.course,
      rating: t.rating || 5,
      testimonial: t.testimonial,
      photo: t.photo || null,
      verified: t.verified !== false,
      status: 'approved',
      date: t.date || 'March 2026',
      created_at: new Date(Date.UTC(2026, 2, 1 + idx)).toISOString()
    })),
    noolbytes_quiz_questions: [],
    noolbytes_user_assessments: [],
    noolbytes_password_resets: [],
    noolbytes_contact_inquiries: [],
    noolbytes_career_applications: [],
    noolbytes_college_training_requests: [],
    noolbytes_corporate_training_requests: [],
    noolbytes_workshop_registrations: [],
    noolbytes_payments: []
  };
}

function loadStore() {
  if (global._noolbytesFallbackDb) {
    return global._noolbytesFallbackDb;
  }

  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && !Array.isArray(parsed.noolbytes_users)) {
        const legacyTables = [
          'users',
          'courses',
          'batches',
          'batch_students',
          'enrollments',
          'certificates',
          'testimonials',
          'quiz_questions',
          'user_assessments',
          'password_resets',
          'contact_inquiries',
          'career_applications',
          'college_training_requests',
          'corporate_training_requests',
          'workshop_registrations',
          'payments'
        ];
        for (const t of legacyTables) {
          if (Array.isArray(parsed[t])) {
            parsed[`noolbytes_${t}`] = parsed[t];
            delete parsed[t];
          }
        }
        saveStore(parsed);
      }
      if (parsed && Array.isArray(parsed.noolbytes_users)) {
        const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
        const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
        if (envAdminEmail && envAdminPassword) {
          const existingEnvAdmin = parsed.noolbytes_users.find((u) => (u.email || '').toLowerCase() === envAdminEmail);
          if (!existingEnvAdmin) {
            parsed.noolbytes_users.push({
              id: 'adm_env',
              name: 'Administrator',
              email: envAdminEmail,
              password: hashPassword(envAdminPassword),
              role: 'admin',
              phone: '+91 98400 00001',
              joined_date: 'January 2026',
              created_at: new Date().toISOString()
            });
            saveStore(parsed);
          }
        }
        global._noolbytesFallbackDb = parsed;
        return global._noolbytesFallbackDb;
      }
    }
  } catch (err) {
    console.warn('[FallbackDB] Failed to read disk cache, re-seeding:', err.message || err);
  }

  const seeded = createInitialData();
  const envAdminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const envAdminPassword = (process.env.ADMIN_PASSWORD || '').trim();
  if (envAdminEmail && envAdminPassword && !seeded.noolbytes_users.some((u) => (u.email || '').toLowerCase() === envAdminEmail)) {
    seeded.noolbytes_users.push({
      id: 'adm_env',
      name: 'Administrator',
      email: envAdminEmail,
      password: hashPassword(envAdminPassword),
      role: 'admin',
      phone: '+91 98400 00001',
      joined_date: 'January 2026',
      created_at: new Date().toISOString()
    });
  }

  global._noolbytesFallbackDb = seeded;
  saveStore(global._noolbytesFallbackDb);
  return global._noolbytesFallbackDb;
}

function saveStore(store) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(store), 'utf8');
  } catch (err) {
    console.warn('[FallbackDB] Failed to persist store to disk:', err.message || err);
  }
}

function getTable(store, tableName) {
  if (!Array.isArray(store[tableName])) {
    store[tableName] = [];
  }
  return store[tableName];
}

function splitTopLevelCommas(expr) {
  const parts = [];
  let current = '';
  let quote = null;
  let depth = 0;

  for (let i = 0; i < expr.length; i += 1) {
    const ch = expr[i];
    if (quote) {
      current += ch;
      if (ch === quote && expr[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;

    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseSqlLiteral(token, params, paramCursor) {
  const trimmed = token.trim();
  if (trimmed === '?') {
    const val = params[paramCursor.index];
    paramCursor.index += 1;
    return val;
  }
  if (/^NULL$/i.test(trimmed)) return null;
  if (/^TRUE$/i.test(trimmed)) return true;
  if (/^FALSE$/i.test(trimmed)) return false;
  if (/^UTC_TIMESTAMP\(\)$/i.test(trimmed)) return new Date().toISOString().slice(0, 19).replace('T', ' ');
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if ((trimmed.startsWith("'") && trimmed.endsWith("'")) || (trimmed.startsWith('"') && trimmed.endsWith('"'))) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function stripAlias(colName) {
  const clean = colName.trim();
  const dotIdx = clean.indexOf('.');
  return dotIdx !== -1 ? clean.slice(dotIdx + 1) : clean;
}

function splitBooleanTerms(whereSql, operatorWord) {
  const parts = [];
  let current = '';
  let quote = null;
  let depth = 0;
  const target = ` ${operatorWord} `;

  for (let i = 0; i < whereSql.length; i += 1) {
    const ch = whereSql[i];
    if (quote) {
      current += ch;
      if (ch === quote && whereSql[i - 1] !== '\\') quote = null;
      continue;
    }
    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      continue;
    }
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;

    if (depth === 0 && whereSql.slice(i, i + target.length).toUpperCase() === target) {
      parts.push(current.trim());
      current = '';
      i += target.length - 1;
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function compilePredicate(whereSql, params, paramCursor) {
  if (!whereSql || !whereSql.trim()) return () => true;

  let expr = whereSql.trim();
  while (expr.startsWith('(') && expr.endsWith(')')) {
    let depth = 0;
    let wrapsAll = true;
    for (let i = 0; i < expr.length; i += 1) {
      if (expr[i] === '(') depth += 1;
      else if (expr[i] === ')') depth -= 1;
      if (depth === 0 && i < expr.length - 1) {
        wrapsAll = false;
        break;
      }
    }
    if (wrapsAll) expr = expr.slice(1, -1).trim();
    else break;
  }

  const orTerms = splitBooleanTerms(expr, 'OR');
  if (orTerms.length > 1) {
    const fns = orTerms.map((term) => compilePredicate(term, params, paramCursor));
    return (row) => fns.some((fn) => fn(row));
  }

  const andTerms = splitBooleanTerms(expr, 'AND');
  if (andTerms.length > 1) {
    const fns = andTerms.map((term) => compilePredicate(term, params, paramCursor));
    return (row) => fns.every((fn) => fn(row));
  }

  // Handle single comparisons like LOWER(email) = ?, expires_at > UTC_TIMESTAMP(), score >= (total * 0.7), col = 'val'
  const gtMatch = expr.match(/^([A-Za-z0-9_.()]+)\s*>\s*UTC_TIMESTAMP\(\)$/i);
  if (gtMatch) {
    const col = stripAlias(gtMatch[1]);
    return (row) => {
      const v = row[col];
      if (!v) return false;
      const time = new Date(String(v).endsWith('Z') ? v : `${String(v).replace(' ', 'T')}Z`).getTime();
      return !Number.isNaN(time) && time > Date.now();
    };
  }

  if (/^score\s*>=\s*\(total\s*\*\s*0\.7\)$/i.test(expr)) {
    return (row) => Number(row.score) >= Number(row.total) * 0.7;
  }
  if (/^score\s*<\s*\(total\s*\*\s*0\.7\)$/i.test(expr)) {
    return (row) => Number(row.score) < Number(row.total) * 0.7;
  }

  const eqMatch = expr.match(/^(LOWER|UPPER)?\s*\(?\s*([A-Za-z0-9_.]+)\s*\)?\s*=\s*(.+)$/i);
  if (eqMatch) {
    const fnName = eqMatch[1] ? eqMatch[1].toUpperCase() : null;
    const col = stripAlias(eqMatch[2]);
    const rhsVal = parseSqlLiteral(eqMatch[3], params, paramCursor);

    return (row) => {
      let rowVal = row[col];
      if (rowVal === undefined || rowVal === null) return false;
      if (fnName === 'LOWER') rowVal = String(rowVal).toLowerCase();
      else if (fnName === 'UPPER') rowVal = String(rowVal).toUpperCase();

      if (typeof rhsVal === 'boolean') return Boolean(rowVal) === rhsVal;
      if (typeof rhsVal === 'number') return Number(rowVal) === rhsVal;
      return String(rowVal) === String(rhsVal);
    };
  }

  return () => true;
}

function applyOrderAndLimit(rows, orderClause, limitClause) {
  let result = [...rows];
  if (orderClause) {
    const parts = orderClause.trim().split(/\s+/);
    const col = stripAlias(parts[0]);
    const dir = (parts[1] || 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
    result.sort((a, b) => {
      const av = a[col];
      const bv = b[col];
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
    });
  }
  if (limitClause) {
    const lim = parseInt(limitClause, 10);
    if (!Number.isNaN(lim) && lim >= 0) {
      result = result.slice(0, lim);
    }
  }
  return result;
}

export function executeFallbackQuery(rawSql, params = []) {
  const store = loadStore();
  const sql = String(rawSql || '').replace(/\s+/g, ' ').trim();
  const paramCursor = { index: 0 };

  if (/^(CREATE|ALTER)\s+TABLE/i.test(sql)) {
    return { affectedRows: 0 };
  }

  // Special JOIN query for /api/student/batches
  if (/FROM\s+noolbytes_batches\s+b\s+INNER\s+JOIN\s+noolbytes_batch_students\s+bs/i.test(sql)) {
    const targetEmail = String(params[0] || '').trim().toLowerCase();
    const assignedBatchIds = new Set(
      getTable(store, 'noolbytes_batch_students')
        .filter((bs) => String(bs.student_email || '').trim().toLowerCase() === targetEmail)
        .map((bs) => bs.batch_id)
    );
    return getTable(store, 'noolbytes_batches')
      .filter((b) => assignedBatchIds.has(b.id))
      .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
      .map((b) => ({ ...b }));
  }

  // INSERT INTO
  const insertMatch = sql.match(/^INSERT\s+INTO\s+([A-Za-z0-9_]+)\s*\(([^)]+)\)\s*VALUES\s*\((.+)\)$/i);
  if (insertMatch) {
    const tableName = insertMatch[1];
    const cols = insertMatch[2].split(',').map((c) => c.trim());
    const valTokens = splitTopLevelCommas(insertMatch[3]);
    const row = {};
    cols.forEach((col, i) => {
      row[col] = parseSqlLiteral(valTokens[i] ?? 'NULL', params, paramCursor);
    });

    if (row.id === undefined || row.id === null) {
      store._meta.nextId += 1;
      row.id = store._meta.nextId;
    }
    if (!row.created_at) {
      row.created_at = new Date().toISOString();
    }

    const table = getTable(store, tableName);
    table.push(row);
    saveStore(store);
    return { insertId: row.id, affectedRows: 1 };
  }

  // UPDATE
  const updateMatch = sql.match(/^UPDATE\s+([A-Za-z0-9_]+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/i);
  if (updateMatch) {
    const tableName = updateMatch[1];
    const setTokens = splitTopLevelCommas(updateMatch[2]);
    const assignments = setTokens.map((pair) => {
      const eqIdx = pair.indexOf('=');
      const col = pair.slice(0, eqIdx).trim();
      const val = parseSqlLiteral(pair.slice(eqIdx + 1), params, paramCursor);
      return [col, val];
    });
    const predicate = compilePredicate(updateMatch[3], params, paramCursor);
    const table = getTable(store, tableName);
    let affectedRows = 0;

    table.forEach((row) => {
      if (predicate(row)) {
        assignments.forEach(([col, val]) => {
          row[col] = val;
        });
        affectedRows += 1;
      }
    });

    if (affectedRows > 0) saveStore(store);
    return { affectedRows };
  }

  // DELETE
  const deleteMatch = sql.match(/^DELETE\s+FROM\s+([A-Za-z0-9_]+)(?:\s+WHERE\s+(.+))?$/i);
  if (deleteMatch) {
    const tableName = deleteMatch[1];
    const predicate = compilePredicate(deleteMatch[2], params, paramCursor);
    const table = getTable(store, tableName);
    const before = table.length;
    store[tableName] = table.filter((row) => !predicate(row));
    const affectedRows = before - store[tableName].length;
    if (affectedRows > 0) saveStore(store);
    return { affectedRows };
  }

  // SELECT
  const selectMatch = sql.match(
    /^SELECT\s+(.+?)\s+FROM\s+([A-Za-z0-9_]+)(?:\s+(?!WHERE\b|ORDER\b|LIMIT\b)([A-Za-z0-9_]+))?(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i
  );
  if (selectMatch) {
    const selectCols = selectMatch[1].trim();
    const tableName = selectMatch[2];
    const alias = selectMatch[3];
    const whereSql = selectMatch[4];
    const orderSql = selectMatch[5];
    const limitSql = selectMatch[6];

    // If table name matches a keyword false positive without alias handling, guard cleanly
    const table = getTable(store, tableName);
    const normalizedWhere = alias
      ? whereSql
      : whereSql;
    const predicate = compilePredicate(normalizedWhere, params, paramCursor);
    const filtered = table.filter(predicate);

    // Aggregate queries used by /api/admin/stats
    if (/^COUNT\(\s*\*\s*\)\s+AS\s+total$/i.test(selectCols)) {
      return [{ total: filtered.length }];
    }
    if (/^COUNT\(\s*DISTINCT\s+course_id\s*\)\s+AS\s+total$/i.test(selectCols)) {
      const distinct = new Set(filtered.map((r) => r.course_id).filter(Boolean));
      return [{ total: distinct.size }];
    }
    if (/^AVG\(\s*rating\s*\)\s+AS\s+avg_rate$/i.test(selectCols)) {
      if (filtered.length === 0) return [{ avg_rate: 5 }];
      const sum = filtered.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
      return [{ avg_rate: sum / filtered.length }];
    }

    const ordered = applyOrderAndLimit(filtered, orderSql, limitSql);
    if (selectCols === '*') {
      return ordered.map((r) => ({ ...r }));
    }

    const cols = selectCols.split(',').map((c) => stripAlias(c));
    return ordered.map((row) => {
      const projected = {};
      cols.forEach((col) => {
        projected[col] = row[col];
      });
      return projected;
    });
  }

  console.warn('[FallbackDB] Unhandled SQL pattern:', sql);
  return [];
}
