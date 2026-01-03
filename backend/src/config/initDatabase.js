
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
console.log('=== initDatabase.js 调试信息 ===');
console.log('.env 文件路径:', path.resolve(__dirname, '../../.env'));
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***已设置***' : '未设置');
const pool = require('./database');
async function initDatabase() {
  try {
    // 创建 users 表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // 创建 todos 表
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS todos (
        id INT PRIMARY KEY AUTO_INCREMENT,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    
    // 创建索引以提高查询性能
    await pool.execute(`
      CREATE INDEX IF NOT EXISTS idx_user_id ON todos(user_id)
    `);
    
    console.log('✅ 数据库表创建成功！');
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error);
  }
}

// 如果直接运行此文件，执行初始化
if (require.main === module) {
  initDatabase().then(() => {
    console.log('数据库初始化完成');
    process.exit(0);
  });
}

module.exports = initDatabase;