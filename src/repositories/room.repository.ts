import { getDb } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface RoomRow {
  id: string;
  number: number;
  type: string;
  capacity: number;
  price_per_night: number;
  status: string;
}

function rowToRoom(row: any[]): RoomRow {
  return { id: row[0], number: row[1], type: row[2], capacity: row[3], price_per_night: row[4], status: row[5] };
}

export class RoomRepository {
  findAll(): RoomRow[] {
    const db = getDb();
    const stmt = db.prepare('SELECT id, number, type, capacity, price_per_night, status FROM rooms ORDER BY number');
    const results: RoomRow[] = [];
    while (stmt.step()) results.push(rowToRoom(stmt.get()));
    stmt.free();
    return results;
  }

  findById(id: string): RoomRow | undefined {
    const db = getDb();
    const stmt = db.prepare('SELECT id, number, type, capacity, price_per_night, status FROM rooms WHERE id = ?');
    stmt.bind([id]);
    const result = stmt.step() ? rowToRoom(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  findByNumber(number: number): RoomRow | undefined {
    const db = getDb();
    const stmt = db.prepare('SELECT id, number, type, capacity, price_per_night, status FROM rooms WHERE number = ?');
    stmt.bind([number]);
    const result = stmt.step() ? rowToRoom(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  create(data: { number: number; type: string; capacity: number; price_per_night: number }): RoomRow {
    const db = getDb();
    const id = uuidv4();
    db.run(
      "INSERT INTO rooms (id, number, type, capacity, price_per_night, status) VALUES (?, ?, ?, ?, ?, 'ATIVO')",
      [id, data.number, data.type, data.capacity, data.price_per_night]
    );
    return this.findById(id)!;
  }

  update(id: string, data: Partial<{ number: number; type: string; capacity: number; price_per_night: number; status: string }>): RoomRow | undefined {
    const db = getDb();
    const fields: string[] = [];
    const values: any[] = [];

    if (data.number !== undefined) { fields.push('number = ?'); values.push(data.number); }
    if (data.type !== undefined) { fields.push('type = ?'); values.push(data.type); }
    if (data.capacity !== undefined) { fields.push('capacity = ?'); values.push(data.capacity); }
    if (data.price_per_night !== undefined) { fields.push('price_per_night = ?'); values.push(data.price_per_night); }
    if (data.status !== undefined) { fields.push('status = ?'); values.push(data.status); }

    if (fields.length === 0) return this.findById(id);

    values.push(id);
    db.run(`UPDATE rooms SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDb();
    db.run('DELETE FROM rooms WHERE id = ?', [id]);
    return db.getRowsModified() > 0;
  }

  hasReservations(roomId: string): boolean {
    const db = getDb();
    const stmt = db.prepare('SELECT COUNT(*) as count FROM reservations WHERE room_id = ?');
    stmt.bind([roomId]);
    stmt.step();
    const count = stmt.get()[0] as number;
    stmt.free();
    return count > 0;
  }
}
