import mysql from 'mysql2/promise';
import { executeFallbackQuery } from '@/lib/localFallbackDb';

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 4,
  queueLimit: 0,
  connectTimeout: 8000,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
};

if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
  console.warn('[DB] Missing DB_HOST, DB_USER, or DB_NAME environment variables.');
}

// Global singleton connection pool for Next.js to prevent ER_TOO_MANY_USER_CONNECTIONS
if (!global._mysqlPool) {
  global._mysqlPool = mysql.createPool(dbConfig);
}

const pool = global._mysqlPool;

// Global fallback in-memory store so submissions survive temporary DB outage
if (!global._inMemorySubmissions) {
  global._inMemorySubmissions = {
    contact: [],
    college: [],
    corporate: [],
    careers: [],
    certificates: []
  };
}

const FALLBACK_ERROR_CODES = new Set([
  'ER_ACCESS_DENIED_ERROR',
  'ER_DBACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'EHOSTUNREACH',
  'ECONNRESET',
  'PROTOCOL_CONNECTION_LOST'
]);

function isDbConnectionError(error) {
  if (!error) return false;
  if (FALLBACK_ERROR_CODES.has(error.code)) return true;
  const msg = String(error.message || '');
  return /access denied|econnrefused|enotfound|etimedout|connection lost/i.test(msg);
}

export async function query(sql, params) {
  if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
    return executeFallbackQuery(sql, params);
  }

  if (global._dbFallbackUntil && Date.now() < global._dbFallbackUntil) {
    return executeFallbackQuery(sql, params);
  }

  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    if (isDbConnectionError(error)) {
      if (!global._dbFallbackUntil || Date.now() >= global._dbFallbackUntil) {
        console.warn('[DB] MySQL unavailable, switching to persistent local fallback store:', error.message || error);
      }
      global._dbFallbackUntil = Date.now() + 60_000;
      return executeFallbackQuery(sql, params);
    }
    console.error('MySQL Query Error:', error.message || error);
    throw error;
  }
}

export async function ensureTableColumns(tableName, columns) {
  if (!tableName || !Array.isArray(columns) || columns.length === 0) return;
  if (!dbConfig.host || !dbConfig.user || !dbConfig.database) return;
  if (global._dbFallbackUntil && Date.now() < global._dbFallbackUntil) return;

  if (!global._verifiedTableColumns) {
    global._verifiedTableColumns = new Set();
  }

  const pending = columns.filter(
    (col) => !global._verifiedTableColumns.has(`${tableName}:${col.name}`)
  );
  if (pending.length === 0) return;

  try {
    const existingRows = await query(
      `SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
      [tableName]
    );
    if (!Array.isArray(existingRows) || existingRows.length === 0) return;

    const existingNames = new Set(
      existingRows.map((r) => String(r.COLUMN_NAME || r.column_name || '').toLowerCase())
    );

    for (const col of pending) {
      const colKey = `${tableName}:${col.name}`;
      if (!existingNames.has(col.name.toLowerCase())) {
        await query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${col.name}\` ${col.definition}`);
      }
      global._verifiedTableColumns.add(colKey);
    }
  } catch (err) {
    // Table may not exist yet or DB may be in fallback mode
  }
}

export function getInMemoryStore() {
  return global._inMemorySubmissions;
}

export default pool;
