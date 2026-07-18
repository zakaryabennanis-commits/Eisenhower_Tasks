const { Pool } = require('pg');
require('dotenv').config();

// يدعم إما DATABASE_URL كاملة (مثل بيئات الاستضافة السحابية)
// أو المتغيرات المنفصلة (للتطوير المحلي)
const pool = process.env.DATABASE_URL
    ? new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false
    })
    : new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'eisenhower_tasks'
    });

pool.on('error', (err) => {
    console.error('خطأ غير متوقع في اتصال قاعدة البيانات:', err);
});

module.exports = pool;
