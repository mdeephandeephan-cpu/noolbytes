import mysql from 'mysql2/promise';

// Global singleton connection pool for Next.js to prevent ER_TOO_MANY_USER_CONNECTIONS
if (!global._mysqlPool) {
  global._mysqlPool = mysql.createPool({
    host: process.env.DB_HOST || 'sql12.freesqldatabase.com',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'sql12836314',
    password: process.env.DB_PASSWORD || 'tezhT4mCTx',
    database: process.env.DB_NAME || 'sql12836314',
    waitForConnections: true,
    connectionLimit: 2, // Low limit to respect FreeSQLDatabase max user connection limit
    queueLimit: 0,
    connectTimeout: 10000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0
  });
}

const pool = global._mysqlPool;

// Global fallback in-memory store so data is NEVER lost if MySQL pool is saturated
if (!global._inMemorySubmissions) {
  global._inMemorySubmissions = {
    contact: [],
    college: [],
    corporate: [],
    careers: [],
    certificates: []
  };
}

export async function query(sql, params) {
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('MySQL Query Error:', error.message || error);
    throw error;
  }
}

export function getInMemoryStore() {
  return global._inMemorySubmissions;
}

export default pool;
