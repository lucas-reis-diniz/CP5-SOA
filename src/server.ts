import app from './app';
import { initDatabase } from './config/database';
import fs from 'fs';
import path from 'path';

const PORT = process.env.PORT || 3000;

async function bootstrap(): Promise<void> {
  const db = await initDatabase();

  // Rodar migração
  const migrationsDir = path.join(__dirname, 'database', 'migrations');
  if (fs.existsSync(migrationsDir)) {
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
      console.log(`[migrate] Aplicando: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
      db.exec(sql);
    }
  }

  // Rodar seed
  const seedFile = path.join(__dirname, 'database', 'seeds', 'seed.sql');
  if (fs.existsSync(seedFile)) {
    const seedSql = fs.readFileSync(seedFile, 'utf-8');
    db.exec(seedSql);
    console.log('[seed] Dados iniciais carregados.');
  }

  app.listen(PORT, () => {
    console.log(`SisHotel API rodando em http://localhost:${PORT}`);
    console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('Erro ao iniciar aplicação:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});
