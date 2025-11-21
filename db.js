require('dotenv').config();
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed!');
        console.error('Error:', err.message);
        process.exit(1);
    }

    const env = process.env.DB_HOST?.includes('localhost') ? 'LOCAL' : 'HOSTINGER (GLOBAL)';
    console.log(`MySQL Connected → ${env} → ${process.env.DB_NAME}`);
});

module.exports = db;