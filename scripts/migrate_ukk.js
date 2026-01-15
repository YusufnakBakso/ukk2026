const { Client } = require('pg');
require('dotenv').config();

async function migrate() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        await client.connect();
        console.log('Connected to DB');

        // Check columns in users table
        const checkRes = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users'
        `);

        const columns = checkRes.rows.map(r => r.column_name);
        console.log('Current columns:', columns);

        if (columns.includes('id') && !columns.includes('id_user')) {
            await client.query('ALTER TABLE users RENAME COLUMN id TO id_user');
            console.log('Renamed users.id to id_user');
        }

        if (columns.includes('role_id') && !columns.includes('id_role')) {
            await client.query('ALTER TABLE users RENAME COLUMN role_id TO id_role');
            console.log('Renamed users.role_id to id_role');
        }

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
