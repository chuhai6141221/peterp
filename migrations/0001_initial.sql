PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS shops (
  id TEXT PRIMARY KEY,
  shop_name TEXT NOT NULL,
  owner_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS shop_members (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'owner',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (shop_id, email),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS booking_settings (
  shop_id TEXT PRIMARY KEY,
  shop_name TEXT NOT NULL,
  booking_label TEXT NOT NULL DEFAULT 'Online Booking',
  booking_title TEXT NOT NULL DEFAULT 'Book a calmer grooming day.',
  booking_description TEXT NOT NULL DEFAULT '',
  rating_text TEXT NOT NULL DEFAULT '',
  phone_display TEXT NOT NULL DEFAULT '',
  phone_href TEXT NOT NULL DEFAULT '',
  hero_image TEXT NOT NULL DEFAULT '',
  deposit_enabled INTEGER NOT NULL DEFAULT 1,
  deposit_amount_cents INTEGER NOT NULL DEFAULT 2500,
  show_availability INTEGER NOT NULL DEFAULT 1,
  confirmation_note TEXT NOT NULL DEFAULT '',
  sms_enabled INTEGER NOT NULL DEFAULT 1,
  sms_reminder_hours INTEGER NOT NULL DEFAULT 24,
  sms_pickup_enabled INTEGER NOT NULL DEFAULT 1,
  sms_template TEXT NOT NULL DEFAULT '',
  sms_opt_out_text TEXT NOT NULL DEFAULT 'Reply STOP to opt out.',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS services (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  name TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  price_cents INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  deposit_cents INTEGER,
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  client_name TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pets (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  pet_name TEXT NOT NULL,
  breed TEXT NOT NULL DEFAULT '',
  size TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  pet_id TEXT NOT NULL,
  service_id TEXT NOT NULL,
  scheduled_date TEXT NOT NULL,
  scheduled_time TEXT NOT NULL,
  groomer TEXT NOT NULL DEFAULT 'Unassigned',
  status TEXT NOT NULL DEFAULT 'Pending',
  source TEXT NOT NULL DEFAULT 'customer',
  notes TEXT NOT NULL DEFAULT '',
  sms_opt_in INTEGER NOT NULL DEFAULT 1,
  deposit_required_cents INTEGER NOT NULL DEFAULT 0,
  deposit_status TEXT NOT NULL DEFAULT 'Not collected',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE RESTRICT,
  FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE RESTRICT,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS waitlist (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  client_id TEXT NOT NULL,
  pet_id TEXT NOT NULL,
  service_id TEXT,
  requested_date TEXT,
  requested_window TEXT NOT NULL DEFAULT '',
  priority INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE,
  FOREIGN KEY (pet_id) REFERENCES pets(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS message_logs (
  id TEXT PRIMARY KEY,
  shop_id TEXT NOT NULL,
  booking_id TEXT,
  client_id TEXT,
  channel TEXT NOT NULL DEFAULT 'sms',
  message_type TEXT NOT NULL DEFAULT 'reminder',
  recipient TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'queued',
  provider_message_id TEXT,
  sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (shop_id) REFERENCES shops(id) ON DELETE CASCADE,
  FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_services_shop ON services(shop_id);
CREATE INDEX IF NOT EXISTS idx_clients_shop_name ON clients(shop_id, client_name);
CREATE INDEX IF NOT EXISTS idx_clients_shop_phone ON clients(shop_id, phone);
CREATE INDEX IF NOT EXISTS idx_pets_shop_client ON pets(shop_id, client_id);
CREATE INDEX IF NOT EXISTS idx_pets_shop_name ON pets(shop_id, pet_name);
CREATE INDEX IF NOT EXISTS idx_bookings_shop_date ON bookings(shop_id, scheduled_date, scheduled_time);
CREATE INDEX IF NOT EXISTS idx_bookings_shop_status ON bookings(shop_id, status);
CREATE INDEX IF NOT EXISTS idx_waitlist_shop ON waitlist(shop_id, created_at);
CREATE INDEX IF NOT EXISTS idx_message_logs_shop ON message_logs(shop_id, created_at);
