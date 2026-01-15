const { Client } = require('pg');
require('dotenv').config();

async function revert() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        await client.connect();
        console.log('Connected to DB');

        const checkRes = await client.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name='users'
        `);

        const columns = checkRes.rows.map(r => r.column_name);

        if (columns.includes('id_user')) {
            await client.query('ALTER TABLE users RENAME COLUMN id_user TO id');
            console.log('Renamed users.id_user TO id');
        }

        if (columns.includes('id_role')) {
            await client.query('ALTER TABLE users RENAME COLUMN id_role TO role_id');
            console.log('Renamed users.id_role TO role_id');
        }

    } catch (err) {
        console.error('Revert failed:', err);
    } finally {
        await client.end();
    }
}

revert();
