import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { getDb } from './index';

async function migrate() {
  const db = getDb();

  await db.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version VARCHAR(255) PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const migrationsDir = join(__dirname, 'migrations');
  const files = readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const version = file.replace('.sql', '');
    const { rows } = await db.query(
      'SELECT version FROM schema_migrations WHERE version = $1',
      [version]
    );
    if (rows.length > 0) {
      console.log(`Skipping ${version} (already applied)`);
      continue;
    }

    const sql = readFileSync(join(migrationsDir, file), 'utf-8');
    console.log(`Applying ${version}...`);
    await db.query(sql);
    await db.query('INSERT INTO schema_migrations (version) VALUES ($1)', [
      version,
    ]);
    console.log(`Applied ${version}`);
  }

  console.log('Migrations complete');
  await db.end();
}

migrate().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
