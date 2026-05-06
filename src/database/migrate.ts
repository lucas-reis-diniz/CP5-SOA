import { initDatabase } from '../config/database';
import fs from 'fs';
import path from 'path';

async function migrate(): Promise<void> {
  const db = await initDatabase();

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    console.log(`Aplicando migração: ${file}`);
    db.run(sql);
    console.log(`Migração ${file} aplicada com sucesso.`);
  }

  console.log('Todas as migrações foram processadas.');
}

migrate().catch(console.error);
