const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function init() {
    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    try {
        await pool.query(schema);
        console.log('✅ تم إنشاء الجداول بنجاح.');
    } catch (err) {
        console.error('❌ فشل إنشاء الجداول:', err.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

init();
