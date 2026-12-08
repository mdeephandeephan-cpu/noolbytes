const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), '.env.local'));
loadEnvFile(path.resolve(process.cwd(), '.env'));

const dbConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectTimeout: 15000
};

async function ensureColumn(conn, tableName, colName, colDef) {
  const [cols] = await conn.query(`SHOW COLUMNS FROM \`${tableName}\` LIKE ?`, [colName]);
  if (!Array.isArray(cols) || cols.length === 0) {
    await conn.query(`ALTER TABLE \`${tableName}\` ADD COLUMN \`${colName}\` ${colDef}`);
  }
}

async function initDB() {
  if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
    throw new Error('Missing DB_HOST, DB_USER, or DB_NAME environment variables.');
  }
  const safeDbName = String(dbConfig.database).replace(/[^a-zA-Z0-9_]/g, '');
  if (!safeDbName) {
    throw new Error('Invalid DB_NAME environment variable.');
  }

  console.log(`Connecting to MySQL database server at ${dbConfig.host}:${dbConfig.port}...`);
  const conn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password ?? '',
    connectTimeout: dbConfig.connectTimeout
  });
  await conn.query(`CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await conn.query(`USE \`${safeDbName}\``);
  console.log(`Successfully connected to MySQL database "${safeDbName}"!`);

  const tablesToMigrate = [
    'users',
    'courses',
    'certificates',
    'testimonials',
    'enrollments',
    'workshop_registrations',
    'contact_inquiries',
    'user_assessments',
    'quiz_questions',
    'batches',
    'batch_students',
    'password_resets',
    'college_training_requests',
    'corporate_training_requests',
    'career_applications',
    'payments'
  ];

  // Rename legacy unprefixed tables to noolbytes_* if they exist and target does not
  const [existingTablesRows] = await conn.query('SHOW TABLES');
  const existingTables = new Set(existingTablesRows.map((row) => Object.values(row)[0]));
  for (const baseName of tablesToMigrate) {
    const prefixedName = `noolbytes_${baseName}`;
    if (existingTables.has(baseName) && !existingTables.has(prefixedName)) {
      console.log(`Renaming legacy table "${baseName}" -> "${prefixedName}"...`);
      await conn.query(`RENAME TABLE \`${baseName}\` TO \`${prefixedName}\``);
    }
  }

  // 1. NOOLBYTES_USERS TABLE
  console.log('Creating noolbytes_users table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_users (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(191) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('student', 'admin') NOT NULL DEFAULT 'student',
      phone VARCHAR(64),
      status VARCHAR(64) DEFAULT 'ACTIVE',
      joined_date VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 2. NOOLBYTES_COURSES TABLE
  console.log('Creating noolbytes_courses table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_courses (
      id VARCHAR(64) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      slug VARCHAR(191) UNIQUE NOT NULL,
      level VARCHAR(64),
      duration VARCHAR(64),
      mode VARCHAR(64),
      price VARCHAR(64),
      original_price VARCHAR(64),
      rating DECIMAL(3,2),
      enrolled_count INT DEFAULT 0,
      short_description TEXT,
      badge VARCHAR(64),
      technologies LONGTEXT,
      overview TEXT,
      topics LONGTEXT,
      curriculum LONGTEXT,
      projects LONGTEXT,
      outcomes LONGTEXT,
      status VARCHAR(64) DEFAULT 'ACTIVE',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 3. NOOLBYTES_CERTIFICATES TABLE
  console.log('Creating noolbytes_certificates table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_certificates (
      id VARCHAR(64) PRIMARY KEY,
      student_name VARCHAR(255) NOT NULL,
      student_email VARCHAR(191),
      course_name VARCHAR(255) NOT NULL,
      batch VARCHAR(255) DEFAULT '2026-B1',
      issue_date VARCHAR(64) NOT NULL,
      duration VARCHAR(64),
      grade VARCHAR(64),
      status ENUM('PENDING_ISSUANCE', 'ISSUED') DEFAULT 'ISSUED',
      instructor VARCHAR(255) DEFAULT 'M.DEEPHAN',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 4. NOOLBYTES_TESTIMONIALS TABLE
  console.log('Creating noolbytes_testimonials table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_testimonials (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      role VARCHAR(255),
      course VARCHAR(255),
      rating INT DEFAULT 5,
      testimonial TEXT NOT NULL,
      photo VARCHAR(512),
      verified BOOLEAN DEFAULT TRUE,
      status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
      date VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 5. NOOLBYTES_ENROLLMENTS TABLE
  console.log('Creating noolbytes_enrollments table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_enrollments (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      student_name VARCHAR(255) NOT NULL,
      student_email VARCHAR(191) NOT NULL,
      student_phone VARCHAR(64),
      course_id VARCHAR(64) NOT NULL,
      course_title VARCHAR(255) NOT NULL,
      batch_id VARCHAR(64) DEFAULT '2026-B1',
      discount_applied VARCHAR(64),
      final_price VARCHAR(64),
      total_fee INT DEFAULT 0,
      paid_amount INT DEFAULT 0,
      balance_amount INT DEFAULT 0,
      payment_status ENUM('PAID', 'PARTIAL', 'PENDING') DEFAULT 'PAID',
      installment_count INT DEFAULT 1,
      status VARCHAR(64) DEFAULT 'ENROLLED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await ensureColumn(conn, 'noolbytes_enrollments', 'total_fee', 'INT DEFAULT 0');
  await ensureColumn(conn, 'noolbytes_enrollments', 'paid_amount', 'INT DEFAULT 0');
  await ensureColumn(conn, 'noolbytes_enrollments', 'balance_amount', 'INT DEFAULT 0');
  await ensureColumn(conn, 'noolbytes_enrollments', 'payment_status', "ENUM('PAID', 'PARTIAL', 'PENDING') DEFAULT 'PAID'");
  await ensureColumn(conn, 'noolbytes_enrollments', 'installment_count', 'INT DEFAULT 1');

  // 6. NOOLBYTES_WORKSHOP_REGISTRATIONS TABLE
  console.log('Creating noolbytes_workshop_registrations table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_workshop_registrations (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      event_id VARCHAR(64) NOT NULL,
      event_title VARCHAR(255) NOT NULL,
      student_name VARCHAR(255) NOT NULL,
      student_email VARCHAR(191) NOT NULL,
      student_phone VARCHAR(64) NOT NULL,
      status VARCHAR(64) DEFAULT 'REGISTERED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 7. NOOLBYTES_CONTACT_INQUIRIES TABLE
  console.log('Creating noolbytes_contact_inquiries table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_contact_inquiries (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(191) NOT NULL,
      phone VARCHAR(64),
      subject VARCHAR(255),
      message TEXT NOT NULL,
      status VARCHAR(64) DEFAULT 'unread',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 8. NOOLBYTES_USER_ASSESSMENTS TABLE
  console.log('Creating noolbytes_user_assessments table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_user_assessments (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      user_email VARCHAR(191) NOT NULL,
      track VARCHAR(255) NOT NULL,
      course_id VARCHAR(64),
      score INT NOT NULL,
      total INT NOT NULL,
      discount VARCHAR(64),
      base_price VARCHAR(64),
      final_price VARCHAR(64),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 9. NOOLBYTES_QUIZ_QUESTIONS TABLE
  console.log('Creating noolbytes_quiz_questions table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_quiz_questions (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      course_id VARCHAR(64) NOT NULL,
      question TEXT NOT NULL,
      option_a VARCHAR(255) NOT NULL,
      option_b VARCHAR(255) NOT NULL,
      option_c VARCHAR(255) NOT NULL,
      option_d VARCHAR(255) NOT NULL,
      correct_option INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 10. NOOLBYTES_BATCHES TABLE
  console.log('Creating noolbytes_batches table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_batches (
      id VARCHAR(64) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      course_id VARCHAR(64) NOT NULL,
      course_title VARCHAR(255) NOT NULL,
      start_date VARCHAR(64),
      end_date VARCHAR(64),
      status ENUM('UPCOMING', 'ACTIVE', 'COMPLETED') DEFAULT 'ACTIVE',
      gmeet_link VARCHAR(255) NULL,
      gmeet_expires_at VARCHAR(64) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);
  await ensureColumn(conn, 'noolbytes_batches', 'gmeet_link', 'VARCHAR(255) NULL');
  await ensureColumn(conn, 'noolbytes_batches', 'gmeet_expires_at', 'VARCHAR(64) NULL');

  // 11. NOOLBYTES_BATCH_STUDENTS TABLE
  console.log('Creating noolbytes_batch_students table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_batch_students (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      batch_id VARCHAR(64) NOT NULL,
      student_email VARCHAR(191) NOT NULL,
      student_name VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 12. NOOLBYTES_PASSWORD_RESETS TABLE
  console.log('Creating noolbytes_password_resets table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_password_resets (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      email VARCHAR(191) NOT NULL,
      token_hash VARCHAR(255) NOT NULL,
      expires_at DATETIME NOT NULL,
      used ENUM('UNUSED', 'USED') DEFAULT 'UNUSED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 13. NOOLBYTES_COLLEGE_TRAINING_REQUESTS TABLE
  console.log('Creating noolbytes_college_training_requests table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_college_training_requests (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(191) NOT NULL,
      phone VARCHAR(64),
      college VARCHAR(255) NOT NULL,
      department VARCHAR(255),
      year VARCHAR(64),
      course_interested VARCHAR(255),
      message TEXT,
      status VARCHAR(64) DEFAULT 'NEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 14. NOOLBYTES_CORPORATE_TRAINING_REQUESTS TABLE
  console.log('Creating noolbytes_corporate_training_requests table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_corporate_training_requests (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(191) NOT NULL,
      phone VARCHAR(64),
      company VARCHAR(255) NOT NULL,
      designation VARCHAR(255),
      training_requirement VARCHAR(255),
      team_size VARCHAR(64),
      message TEXT,
      status VARCHAR(64) DEFAULT 'NEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 15. NOOLBYTES_CAREER_APPLICATIONS TABLE
  console.log('Creating noolbytes_career_applications table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS noolbytes_career_applications (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(191) NOT NULL,
      phone VARCHAR(64),
      position VARCHAR(255) NOT NULL,
      qualification VARCHAR(255),
      experience VARCHAR(64),
      resume_link TEXT,
      message TEXT,
      status VARCHAR(64) DEFAULT 'NEW',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 16. NOOLBYTES_PAYMENTS TABLE
  console.log('Creating noolbytes_payments table...');
  await conn.query(`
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
  await ensureColumn(conn, 'noolbytes_payments', 'total_course_fee', 'INT DEFAULT 0');
  await ensureColumn(conn, 'noolbytes_payments', 'remaining_balance', 'INT DEFAULT 0');
  await ensureColumn(conn, 'noolbytes_payments', 'payment_type', "ENUM('FULL', 'PARTIAL', 'INSTALLMENT') DEFAULT 'FULL'");

  // SEED DEFAULT USERS IF EMPTY
  const [userRows] = await conn.query('SELECT COUNT(*) as count FROM noolbytes_users');
  if (userRows[0].count === 0) {
    console.log('Seeding default users into MySQL...');
    await conn.query(`
      INSERT INTO noolbytes_users (id, name, email, password, role, joined_date) VALUES
      ('admin_01', 'NOOLBYTES Admin', 'admin@noolbytes.com', 'admin123', 'admin', 'January 2026'),
      ('std_01', 'Priya Sundaram', 'priya@example.com', 'student123', 'student', 'January 2026'),
      ('std_02', 'Arun Kumar', 'arun@example.com', 'student123', 'student', 'February 2026'),
      ('std_03', 'Rahul M', 'rahul@example.com', 'student123', 'student', 'March 2026'),
      ('std_04', 'Kavitha R', 'kavitha@example.com', 'student123', 'student', 'April 2026');
    `);
  }

  // SEED BATCHES IF EMPTY
  const [batchRows] = await conn.query('SELECT COUNT(*) as count FROM noolbytes_batches');
  if (batchRows[0].count === 0) {
    console.log('Seeding default batches into MySQL...');
    await conn.query(`
      INSERT INTO noolbytes_batches (id, name, course_id, course_title, start_date, end_date, status) VALUES
      ('2026-B1', 'Spring 2026 Python Batch', 'python-programming', 'Python Programming', 'Jan 15, 2026', 'Mar 15, 2026', 'ACTIVE'),
      ('2026-B2', 'Spring 2026 Full Stack Batch', 'full-stack-development', 'Full Stack Web Development', 'Feb 01, 2026', 'May 30, 2026', 'ACTIVE');
    `);
  }

  console.log('🎉 MySQL Database Schema & Seed Initialization Completed Successfully!');
  await conn.end();
}

initDB().catch(err => {
  console.error('Fatal Database Migration Error:', err);
  process.exit(1);
});
