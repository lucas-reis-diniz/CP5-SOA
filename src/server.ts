import app from './app';
import { initDatabase } from './config/database';
import fs from 'fs';
import path from 'path';

const PORT = process.env.PORT || 3000;

async function bootstrap(): Promise<void> {
  console.log('[boot] Inicializando banco de dados...');
  const db = await initDatabase();
  console.log('[boot] Banco inicializado (SQLite in-memory via sql.js).');

  // Rodar migrações
  const possibleMigrationDirs = [
    path.join(__dirname, 'database', 'migrations'),
    path.join(__dirname, '..', 'src', 'database', 'migrations'),
  ];

  let migrationsDir: string | null = null;
  for (const dir of possibleMigrationDirs) {
    if (fs.existsSync(dir)) {
      migrationsDir = dir;
      break;
    }
  }

  if (migrationsDir) {
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
      console.log(`[migrate] Aplicando: ${file}`);
      try {
        db.exec(sql);
        console.log(`[migrate] ${file} OK.`);
      } catch (err: any) {
        console.error(`[migrate] ERRO em ${file}:`, err.message);
      }
    }
  } else {
    console.error('[migrate] AVISO: Diretório de migrações não encontrado! Tentando paths:', possibleMigrationDirs);
  }

  // Rodar seeds
  const possibleSeedFiles = [
    path.join(__dirname, 'database', 'seeds', 'seed.sql'),
    path.join(__dirname, '..', 'src', 'database', 'seeds', 'seed.sql'),
  ];

  let seedFile: string | null = null;
  for (const f of possibleSeedFiles) {
    if (fs.existsSync(f)) {
      seedFile = f;
      break;
    }
  }

  if (seedFile) {
    const seedSql = fs.readFileSync(seedFile, 'utf-8');
    try {
      db.exec(seedSql);
      console.log('[seed] Dados iniciais carregados.');
    } catch (err: any) {
      console.error('[seed] ERRO:', err.message);
    }
  } else {
    console.error('[seed] AVISO: Arquivo de seed não encontrado! Tentando paths:', possibleSeedFiles);
  }

  // Verificação: contar registros
  try {
    const guestCount = db.exec('SELECT COUNT(*) FROM guests');
    const roomCount = db.exec('SELECT COUNT(*) FROM rooms');
    const resCount = db.exec('SELECT COUNT(*) FROM reservations');
    console.log(`[verify] Guests: ${guestCount[0]?.values[0][0]}, Rooms: ${roomCount[0]?.values[0][0]}, Reservations: ${resCount[0]?.values[0][0]}`);
  } catch (err: any) {
    console.error('[verify] ERRO ao contar registros:', err.message);
  }

  app.listen(PORT, () => {
    console.log(`[boot] SisHotel API rodando em http://localhost:${PORT}`);
    console.log(`[boot] Swagger UI: http://localhost:${PORT}/api-docs`);
  });
}

bootstrap().catch((err) => {
  console.error('[boot] Erro fatal ao iniciar aplicação:', err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('[ERRO] Uncaught Exception:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('[ERRO] Unhandled Rejection:', err);
});
