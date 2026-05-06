import { getDb } from '../config/database';
import { v4 as uuidv4 } from 'uuid';

export interface ReservationRow {
  id: string;
  guest_id: string;
  room_id: string;
  checkin_expected: string;
  checkout_expected: string;
  checkin_at: string | null;
  checkout_at: string | null;
  status: string;
  estimated_amount: number | null;
  final_amount: number | null;
  created_at: string;
  updated_at: string | null;
}

const COLS = 'id, guest_id, room_id, checkin_expected, checkout_expected, checkin_at, checkout_at, status, estimated_amount, final_amount, created_at, updated_at';

function rowToReservation(row: any[]): ReservationRow {
  return {
    id: row[0], guest_id: row[1], room_id: row[2],
    checkin_expected: row[3], checkout_expected: row[4],
    checkin_at: row[5], checkout_at: row[6],
    status: row[7], estimated_amount: row[8], final_amount: row[9],
    created_at: row[10], updated_at: row[11],
  };
}

export class ReservationRepository {
  findAll(): ReservationRow[] {
    const db = getDb();
    const stmt = db.prepare(`SELECT ${COLS} FROM reservations ORDER BY created_at DESC`);
    const results: ReservationRow[] = [];
    while (stmt.step()) results.push(rowToReservation(stmt.get()));
    stmt.free();
    return results;
  }

  findById(id: string): ReservationRow | undefined {
    const db = getDb();
    const stmt = db.prepare(`SELECT ${COLS} FROM reservations WHERE id = ?`);
    stmt.bind([id]);
    const result = stmt.step() ? rowToReservation(stmt.get()) : undefined;
    stmt.free();
    return result;
  }

  findByGuestId(guestId: string): ReservationRow[] {
    const db = getDb();
    const stmt = db.prepare(`SELECT ${COLS} FROM reservations WHERE guest_id = ? ORDER BY created_at DESC`);
    stmt.bind([guestId]);
    const results: ReservationRow[] = [];
    while (stmt.step()) results.push(rowToReservation(stmt.get()));
    stmt.free();
    return results;
  }

  hasOverlap(roomId: string, checkinExpected: string, checkoutExpected: string, excludeReservationId?: string): boolean {
    const db = getDb();
    let sql = `
      SELECT COUNT(*) FROM reservations
      WHERE room_id = ?
        AND status != 'CANCELED'
        AND checkin_expected < ?
        AND checkout_expected > ?
    `;
    const params: any[] = [roomId, checkoutExpected, checkinExpected];

    if (excludeReservationId) {
      sql += ' AND id != ?';
      params.push(excludeReservationId);
    }

    const stmt = db.prepare(sql);
    stmt.bind(params);
    stmt.step();
    const count = stmt.get()[0] as number;
    stmt.free();
    return count > 0;
  }

  create(data: {
    guest_id: string;
    room_id: string;
    checkin_expected: string;
    checkout_expected: string;
    estimated_amount: number;
  }): ReservationRow {
    const db = getDb();
    const id = uuidv4();
    const now = new Date().toISOString();

    db.run(
      `INSERT INTO reservations (id, guest_id, room_id, checkin_expected, checkout_expected, status, estimated_amount, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'CREATED', ?, ?, ?)`,
      [id, data.guest_id, data.room_id, data.checkin_expected, data.checkout_expected, data.estimated_amount, now, now]
    );

    return this.findById(id)!;
  }

  updateStatus(id: string, status: string, extra?: { checkin_at?: string; checkout_at?: string; final_amount?: number }): ReservationRow | undefined {
    const db = getDb();
    const now = new Date().toISOString();
    const fields: string[] = ['status = ?', 'updated_at = ?'];
    const values: any[] = [status, now];

    if (extra?.checkin_at) { fields.push('checkin_at = ?'); values.push(extra.checkin_at); }
    if (extra?.checkout_at) { fields.push('checkout_at = ?'); values.push(extra.checkout_at); }
    if (extra?.final_amount !== undefined) { fields.push('final_amount = ?'); values.push(extra.final_amount); }

    values.push(id);
    db.run(`UPDATE reservations SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }
}
