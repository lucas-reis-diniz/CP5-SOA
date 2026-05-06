-- V1__init_schema.sql
-- Migração inicial: criação das tabelas guests, rooms e reservations

CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS guests (
  id CHAR(36) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  document VARCHAR(30) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(30),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_guests PRIMARY KEY (id),
  CONSTRAINT uq_guests_document UNIQUE (document),
  CONSTRAINT uq_guests_email UNIQUE (email)
);

CREATE TABLE IF NOT EXISTS rooms (
  id CHAR(36) NOT NULL,
  number INTEGER NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('STANDARD', 'DELUXE', 'SUITE')),
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  price_per_night DECIMAL(10,2) NOT NULL CHECK (price_per_night > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'ATIVO' CHECK (status IN ('ATIVO', 'INATIVO')),
  CONSTRAINT pk_rooms PRIMARY KEY (id),
  CONSTRAINT uq_rooms_number UNIQUE (number)
);

CREATE TABLE IF NOT EXISTS reservations (
  id CHAR(36) NOT NULL,
  guest_id CHAR(36) NOT NULL,
  room_id CHAR(36) NOT NULL,
  checkin_expected DATE NOT NULL,
  checkout_expected DATE NOT NULL,
  checkin_at TIMESTAMP,
  checkout_at TIMESTAMP,
  status VARCHAR(20) NOT NULL DEFAULT 'CREATED' CHECK (status IN ('CREATED', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELED')),
  estimated_amount DECIMAL(10,2),
  final_amount DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP,
  CONSTRAINT pk_reservations PRIMARY KEY (id),
  CONSTRAINT fk_reservations_guest FOREIGN KEY (guest_id) REFERENCES guests(id),
  CONSTRAINT fk_reservations_room FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE INDEX IF NOT EXISTS idx_rooms_status ON rooms (status);
CREATE INDEX IF NOT EXISTS idx_reservations_room ON reservations (room_id);
CREATE INDEX IF NOT EXISTS idx_reservations_status ON reservations (status);
CREATE INDEX IF NOT EXISTS idx_reservations_date_range ON reservations (checkin_expected, checkout_expected);
