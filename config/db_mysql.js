
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    port: Number(process.env.DB_PORT || 3306),

    ssl: process.env.DB_SSL === 'true'
        ? { rejectUnauthorized: true }
        : undefined,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testConnection() {
    try {
        const connection = await pool.getConnection();

        console.log('MySQL connected successfully');

        connection.release();
    } catch (error) {
        console.error(
            'MySQL connection error:',
            error.message
        );
    }
}

testConnection();

module.exports = pool;
