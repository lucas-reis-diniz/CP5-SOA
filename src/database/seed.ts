import { initDatabase } from '../config/database';
import fs from 'fs';
import path from 'path';

async function seed(): Promise<void> {
  const db = await initDatabase();
  const seedFile = path.join(__dirname, 'seeds', 'seed.sql');
  const sql = fs.readFileSync(seedFile, 'utf-8');

  console.log('Inserindo dados iniciais (seed)...');
  db.run(sql);
  console.log('Seed aplicado com sucesso.');
}

seed().catch(console.error);
