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

  // 1. USERS TABLE
  console.log('Creating users table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS users (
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

  // 2. COURSES TABLE
  console.log('Creating courses table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS courses (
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

  // 3. CERTIFICATES TABLE
  console.log('Creating certificates table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS certificates (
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

  // 4. TESTIMONIALS TABLE
  console.log('Creating testimonials table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS testimonials (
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

  // 5. ENROLLMENTS TABLE
  console.log('Creating enrollments table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS enrollments (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      student_name VARCHAR(255) NOT NULL,
      student_email VARCHAR(191) NOT NULL,
      student_phone VARCHAR(64),
      course_id VARCHAR(64) NOT NULL,
      course_title VARCHAR(255) NOT NULL,
      batch_id VARCHAR(64) DEFAULT '2026-B1',
      discount_applied VARCHAR(64),
      final_price VARCHAR(64),
      status VARCHAR(64) DEFAULT 'ENROLLED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 6. WORKSHOP_REGISTRATIONS TABLE
  console.log('Creating workshop_registrations table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS workshop_registrations (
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

  // 7. CONTACT_INQUIRIES TABLE
  console.log('Creating contact_inquiries table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS contact_inquiries (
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

  // 8. USER_ASSESSMENTS TABLE
  console.log('Creating user_assessments table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS user_assessments (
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

  // 9. QUIZ_QUESTIONS TABLE
  console.log('Creating quiz_questions table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS quiz_questions (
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

  // 10. BATCHES TABLE
  console.log('Creating batches table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS batches (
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
  try {
    await conn.query(`ALTER TABLE batches ADD COLUMN gmeet_link VARCHAR(255) NULL`);
  } catch (e) {}
  try {
    await conn.query(`ALTER TABLE batches ADD COLUMN gmeet_expires_at VARCHAR(64) NULL`);
  } catch (e) {}

  // 11. BATCH_STUDENTS TABLE
  console.log('Creating batch_students table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS batch_students (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      batch_id VARCHAR(64) NOT NULL,
      student_email VARCHAR(191) NOT NULL,
      student_name VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 12. PASSWORD_RESETS TABLE
  console.log('Creating password_resets table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      user_id VARCHAR(64) NOT NULL,
      email VARCHAR(191) NOT NULL,
      token_hash VARCHAR(255) NOT NULL,
      expires_at DATETIME NOT NULL,
      used ENUM('UNUSED', 'USED') DEFAULT 'UNUSED',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `);

  // 13. COLLEGE_TRAINING_REQUESTS TABLE
  console.log('Creating college_training_requests table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS college_training_requests (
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

  // 14. CORPORATE_TRAINING_REQUESTS TABLE
  console.log('Creating corporate_training_requests table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS corporate_training_requests (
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

  // 15. CAREER_APPLICATIONS TABLE
  console.log('Creating career_applications table...');
  await conn.query(`
    CREATE TABLE IF NOT EXISTS career_applications (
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

  // SEED DEFAULT USERS IF EMPTY
  const [userRows] = await conn.query('SELECT COUNT(*) as count FROM users');
  if (userRows[0].count === 0) {
    console.log('Seeding default users into MySQL...');
    await conn.query(`
      INSERT INTO users (id, name, email, password, role, joined_date) VALUES
      ('admin_01', 'NOOLBYTES Admin', 'admin@noolbytes.com', 'admin123', 'admin', 'January 2026'),
      ('std_01', 'Priya Sundaram', 'priya@example.com', 'student123', 'student', 'January 2026'),
      ('std_02', 'Arun Kumar', 'arun@example.com', 'student123', 'student', 'February 2026'),
      ('std_03', 'Rahul M', 'rahul@example.com', 'student123', 'student', 'March 2026'),
      ('std_04', 'Kavitha R', 'kavitha@example.com', 'student123', 'student', 'April 2026');
    `);
  }

  // SEED BATCHES IF EMPTY
  const [batchRows] = await conn.query('SELECT COUNT(*) as count FROM batches');
  if (batchRows[0].count === 0) {
    console.log('Seeding default batches into MySQL...');
    await conn.query(`
      INSERT INTO batches (id, name, course_id, course_title, start_date, end_date, status) VALUES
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
