import { getDb } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface GuestRow {
  id: string;
  full_name: string;
  document: string;
  email: string;
  phone: string | null;
  created_at: string;
}

function rowToGuest(row: any[]): GuestRow {
  return { id: row[0], full_name: row[1], document: row[2], email: row[3], phone: row[4], created_at: row[5] };
}

export class GuestRepository {
  findAll(): GuestRow[] {
    const db = getDb();
    const stmt = db.prepare('SELECT id, full_name, document, email, phone, created_at FROM guests ORDER BY full_name');
    const results: GuestRow[] = [];
    while (stmt.step()) results.push(rowToGuest(stmt.get()));
    stmt.free();
    return results;
  }

  findById(id: string): GuestRow | undefined {
    const db = getDb();
    const stmt = db.prepare('SELECT id, full_name, document, email, phone, created_at FROM guests WHERE id = ?');
    stmt.bind([id]);
    const result = stmt.step() ? rowToGuest(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  findByDocument(document: string): GuestRow | undefined {
    const db = getDb();
    const stmt = db.prepare('SELECT id, full_name, document, email, phone, created_at FROM guests WHERE document = ?');
    stmt.bind([document]);
    const result = stmt.step() ? rowToGuest(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  findByEmail(email: string): GuestRow | undefined {
    const db = getDb();
    const stmt = db.prepare('SELECT id, full_name, document, email, phone, created_at FROM guests WHERE email = ?');
    stmt.bind([email]);
    const result = stmt.step() ? rowToGuest(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  create(data: { full_name: string; document: string; email: string; phone?: string }): GuestRow {
    const db = getDb();
    const id = uuidv4();
    db.run(
      'INSERT INTO guests (id, full_name, document, email, phone) VALUES (?, ?, ?, ?, ?)',
      [id, data.full_name, data.document, data.email, data.phone || null]
    );
    return this.findById(id)!;
  }

  update(id: string, data: Partial<{ full_name: string; document: string; email: string; phone: string }>): GuestRow | undefined {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.full_name !== undefined) { fields.push('full_name = ?'); values.push(data.full_name); }
    if (data.document !== undefined) { fields.push('document = ?'); values.push(data.document); }
    if (data.email !== undefined) { fields.push('email = ?'); values.push(data.email); }
    if (data.phone !== undefined) { fields.push('phone = ?'); values.push(data.phone); }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.run(`UPDATE guests SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDb();
    db.run('DELETE FROM guests WHERE id = ?', [id]);
    return db.getRowsModified() > 0;
  }
}
