#!/usr/bin/env node

const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'ecoquest',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

async function setupDatabase() {
  try {
    console.log('🌱 Setting up EcoQuest database...\n');

    // Read and execute schema
    console.log('📋 Creating database schema...');
    const schemaPath = path.join(__dirname, 'server', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('✅ Database schema created successfully\n');

    // Read and execute sample data
    console.log('🌱 Inserting sample data...');
    const sampleDataPath = path.join(__dirname, 'server', 'database', 'sample-data.sql');
    const sampleData = fs.readFileSync(sampleDataPath, 'utf8');
    await pool.query(sampleData);
    console.log('✅ Sample data inserted successfully\n');

    // Create a test admin user
    console.log('👤 Creating test admin user...');
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash('admin123', 12);
    
    await pool.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, is_verified)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (email) DO NOTHING
    `, ['admin@ecoquest.edu', hashedPassword, 'Admin', 'User', 'admin', true]);
    
    console.log('✅ Test admin user created (email: admin@ecoquest.edu, password: admin123)\n');

    // Create a test teacher user
    console.log('👨‍🏫 Creating test teacher user...');
    const teacherPassword = await bcrypt.hash('teacher123', 12);
    const schoolId = await pool.query('SELECT id FROM schools LIMIT 1');
    
    await pool.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, school_id, is_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO NOTHING
    `, ['teacher@ecoquest.edu', teacherPassword, 'John', 'Teacher', 'teacher', schoolId.rows[0].id, true]);
    
    console.log('✅ Test teacher user created (email: teacher@ecoquest.edu, password: teacher123)\n');

    // Create a test student user
    console.log('👨‍🎓 Creating test student user...');
    const studentPassword = await bcrypt.hash('student123', 12);
    
    await pool.query(`
      INSERT INTO users (email, password_hash, first_name, last_name, role, school_id, grade, is_verified)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (email) DO NOTHING
    `, ['student@ecoquest.edu', studentPassword, 'Alice', 'Student', 'student', schoolId.rows[0].id, '10', true]);
    
    console.log('✅ Test student user created (email: student@ecoquest.edu, password: student123)\n');

    console.log('🎉 Database setup completed successfully!');
    console.log('\n📝 Test Accounts:');
    console.log('   Admin:    admin@ecoquest.edu / admin123');
    console.log('   Teacher:  teacher@ecoquest.edu / teacher123');
    console.log('   Student:  student@ecoquest.edu / student123');
    console.log('\n🚀 You can now start the development servers with: npm run dev');

  } catch (error) {
    console.error('❌ Error setting up database:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupDatabase();
}

module.exports = setupDatabase;
