import { Client } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

async function migrate() {
    const client = new Client({
        connectionString: process.env.DATABASE_URL,
    });

    try {
        await client.connect();
        console.log('Connected to DB');

        // Rename id to id_user in users
        await client.query('ALTER TABLE users RENAME COLUMN id TO id_user');
        console.log('Renamed users.id to id_user');

        // Rename role_id to id_role in users
        await client.query('ALTER TABLE users RENAME COLUMN role_id TO id_role');
        console.log('Renamed users.role_id to id_role');

        // Update Peminjaman relations if they were using id
        // Actually, Prisma uses id_user now in the schema I *tried* to push.
        // Let's check foreign keys.
        // Usually RENAME COLUMN handles this if they are simple FKs.

    } catch (err) {
        console.error('Migration failed:', err);
    } finally {
        await client.end();
    }
}

migrate();
