const jsonHeaders = {
  "content-type": "application/json; charset=utf-8",
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, PATCH, OPTIONS",
  "access-control-allow-headers": "content-type, authorization, x-coatly-admin-token",
};

const bookingStatuses = new Set([
  "Pending",
  "Confirmed",
  "Checked-in",
  "In Progress",
  "Ready",
  "Completed",
  "Cancelled",
  "No-show",
]);
const defaultServices = [
  {
    id: "bath",
    name: "Bath & Brush",
    duration: 75,
    price: 68,
    note: "Coat cleanse, blow dry, brush-out",
  },
  {
    id: "full-groom",
    name: "Full Groom",
    duration: 135,
    price: 112,
    note: "Bath, haircut, nails, ears",
  },
  {
    id: "deshed",
    name: "De-shedding Treatment",
    duration: 105,
    price: 96,
    note: "Undercoat removal and skin-safe wash",
  },
  {
    id: "nails",
    name: "Nail Trim",
    duration: 20,
    price: 24,
    note: "Trim, file, paw balm",
  },
];

const json = (body, init = {}) =>
  new Response(JSON.stringify(body), {
    ...init,
    headers: {
      ...jsonHeaders,
      ...(init.headers || {}),
    },
  });

const error = (message, status = 400, details = undefined) => json({ ok: false, error: message, details }, { status });

const requireDb = (context) => {
  if (!context.env.DB) {
    throw new Response(
      JSON.stringify({
        ok: false,
        error: "D1 binding missing. Add a DB binding in Cloudflare Pages settings before using this API.",
      }),
      { status: 503, headers: jsonHeaders },
    );
  }
  return context.env.DB;
};

const readJson = async (request) => {
  try {
    return await request.json();
  } catch {
    throw new Response(JSON.stringify({ ok: false, error: "Invalid JSON body" }), { status: 400, headers: jsonHeaders });
  }
};

const routeParts = (request) =>
  new URL(request.url).pathname
    .replace(/^\/api\/?/, "")
    .split("/")
    .filter(Boolean);

const id = (prefix) => `${prefix}_${crypto.randomUUID().replaceAll("-", "")}`;
const now = () => new Date().toISOString();
const asBoolInt = (value, fallback = false) => (value === undefined ? (fallback ? 1 : 0) : value ? 1 : 0);
const dollarsToCents = (value) => Math.round(Number(value || 0) * 100);
const centsToDollars = (value) => Number(value || 0) / 100;

const requireText = (payload, key, label = key) => {
  const value = String(payload[key] || "").trim();
  if (!value) {
    throw new Response(JSON.stringify({ ok: false, error: `${label} is required` }), { status: 400, headers: jsonHeaders });
  }
  return value;
};

const mapShop = (row) => ({
  id: row.id,
  shopName: row.shop_name,
  ownerName: row.owner_name,
  email: row.email,
  phone: row.phone,
  timezone: row.timezone,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapSettings = (row) => ({
  shopName: row.shop_name,
  bookingLabel: row.booking_label,
  bookingTitle: row.booking_title,
  bookingDescription: row.booking_description,
  ratingText: row.rating_text,
  phoneDisplay: row.phone_display,
  phoneHref: row.phone_href,
  heroImage: row.hero_image,
  depositEnabled: Boolean(row.deposit_enabled),
  depositAmount: centsToDollars(row.deposit_amount_cents),
  showAvailability: Boolean(row.show_availability),
  confirmationNote: row.confirmation_note,
  smsEnabled: Boolean(row.sms_enabled),
  smsReminderHours: row.sms_reminder_hours,
  smsPickupEnabled: Boolean(row.sms_pickup_enabled),
  smsTemplate: row.sms_template,
  smsOptOutText: row.sms_opt_out_text,
});

const mapService = (row) => ({
  id: row.id,
  name: row.name,
  duration: row.duration_minutes,
  price: centsToDollars(row.price_cents),
  note: row.note,
  depositAmount: row.deposit_cents === null ? null : centsToDollars(row.deposit_cents),
  isActive: Boolean(row.is_active),
  sortOrder: row.sort_order,
});

const mapPet = (row) => ({
  id: row.id,
  clientId: row.client_id,
  petName: row.pet_name,
  breed: row.breed,
  size: row.size,
  notes: row.notes,
});

const mapClient = (row, pets = []) => ({
  id: row.id,
  clientName: row.client_name,
  phone: row.phone,
  email: row.email,
  notes: row.notes,
  pets,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const mapBooking = (row) => ({
  id: row.id,
  date: row.scheduled_date,
  time: row.scheduled_time,
  clientId: row.client_id,
  petId: row.pet_id,
  serviceId: row.service_id,
  clientName: row.client_name,
  phone: row.phone,
  email: row.email,
  petName: row.pet_name,
  breed: row.breed,
  petSize: row.pet_size,
  groomer: row.groomer,
  status: row.status,
  source: row.source,
  notes: row.notes,
  smsOptIn: Boolean(row.sms_opt_in),
  depositRequired: centsToDollars(row.deposit_required_cents),
  depositStatus: row.deposit_status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const getShop = async (db, shopId) => {
  const row = await db.prepare("SELECT * FROM shops WHERE id = ?").bind(shopId).first();
  return row ? mapShop(row) : null;
};

const ensureShop = async (db, shopId) => {
  const shop = await getShop(db, shopId);
  if (!shop) {
    throw new Response(JSON.stringify({ ok: false, error: "Shop not found" }), { status: 404, headers: jsonHeaders });
  }
  return shop;
};

const getSettings = async (db, shopId) => {
  const row = await db.prepare("SELECT * FROM booking_settings WHERE shop_id = ?").bind(shopId).first();
  return row ? mapSettings(row) : null;
};

const getServices = async (db, shopId) => {
  const { results } = await db
    .prepare("SELECT * FROM services WHERE shop_id = ? ORDER BY sort_order ASC, name ASC")
    .bind(shopId)
    .all();
  return results.map(mapService);
};

const getClients = async (db, shopId) => {
  const [{ results: clientRows }, { results: petRows }] = await Promise.all([
    db.prepare("SELECT * FROM clients WHERE shop_id = ? ORDER BY client_name ASC").bind(shopId).all(),
    db.prepare("SELECT * FROM pets WHERE shop_id = ? ORDER BY pet_name ASC").bind(shopId).all(),
  ]);
  const petsByClient = petRows.reduce((groups, row) => {
    groups[row.client_id] = groups[row.client_id] || [];
    groups[row.client_id].push(mapPet(row));
    return groups;
  }, {});
  return clientRows.map((client) => mapClient(client, petsByClient[client.id] || []));
};

const getBookings = async (db, shopId, url) => {
  const date = url.searchParams.get("date");
  const status = url.searchParams.get("status");
  const filters = [shopId];
  let where = "WHERE b.shop_id = ?";

  if (date) {
    where += " AND b.scheduled_date = ?";
    filters.push(date);
  }
  if (status) {
    where += " AND b.status = ?";
    filters.push(status);
  }

  const { results } = await db
    .prepare(
      `
      SELECT
        b.*,
        c.client_name,
        c.phone,
        c.email,
        p.pet_name,
        p.breed,
        p.size AS pet_size
      FROM bookings b
      LEFT JOIN clients c ON c.id = b.client_id
      LEFT JOIN pets p ON p.id = b.pet_id
      ${where}
      ORDER BY b.scheduled_date DESC, b.scheduled_time DESC
      `,
    )
    .bind(...filters)
    .all();

  return results.map(mapBooking);
};

const getWaitlist = async (db, shopId) => {
  const { results } = await db
    .prepare(
      `
      SELECT
        w.*,
        c.client_name,
        c.phone,
        p.pet_name,
        p.breed,
        p.size AS pet_size,
        s.name AS service_name
      FROM waitlist w
      LEFT JOIN clients c ON c.id = w.client_id
      LEFT JOIN pets p ON p.id = w.pet_id
      LEFT JOIN services s ON s.id = w.service_id
      WHERE w.shop_id = ?
      ORDER BY w.created_at ASC
      `,
    )
    .bind(shopId)
    .all();

  return results.map((row) => ({
    id: row.id,
    clientId: row.client_id,
    petId: row.pet_id,
    serviceId: row.service_id,
    clientName: row.client_name,
    phone: row.phone,
    petName: row.pet_name,
    breed: row.breed,
    petSize: row.pet_size,
    serviceName: row.service_name,
    requestedDate: row.requested_date,
    requestedWindow: row.requested_window,
    priority: row.priority,
    notes: row.notes,
    createdAt: row.created_at,
  }));
};

const createShop = async (db, payload) => {
  const shopId = String(payload.id || id("shop")).trim();
  const existingShop = await getShop(db, shopId);
  if (existingShop) return existingShop;

  const shopName = requireText(payload, "shopName", "Shop name");
  const ownerName = requireText(payload, "ownerName", "Owner name");
  const email = requireText(payload, "email", "Email").toLowerCase();
  const timestamp = now();

  await db
    .prepare(
      `
      INSERT INTO shops (id, shop_name, owner_name, email, phone, timezone, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .bind(shopId, shopName, ownerName, email, payload.phone || "", payload.timezone || "America/New_York", timestamp, timestamp)
    .run();

  await db
    .prepare(
      `
      INSERT INTO booking_settings (
        shop_id, shop_name, booking_label, booking_title, booking_description, rating_text,
        phone_display, phone_href, hero_image, deposit_enabled, deposit_amount_cents,
        show_availability, confirmation_note, sms_enabled, sms_reminder_hours,
        sms_pickup_enabled, sms_template, sms_opt_out_text, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .bind(
      shopId,
      shopName,
      "Online Booking",
      "Book a calmer grooming day.",
      "Choose a service, share a few pet details, and the shop will confirm your time by text.",
      "New shop",
      payload.phone || "",
      payload.phone ? `+${String(payload.phone).replace(/\D/g, "")}` : "",
      payload.heroImage || "",
      1,
      2500,
      1,
      "The shop confirms by text.",
      1,
      24,
      1,
      "Hi {client}, reminder: {pet} has {service} at {time} with {shop}. Reply STOP to opt out.",
      "Reply STOP to opt out.",
      timestamp,
    )
    .run();

  for (const [index, service] of defaultServices.entries()) {
    await db
      .prepare(
        `
        INSERT INTO services (
          id, shop_id, name, duration_minutes, price_cents, note, deposit_cents,
          is_active, sort_order, created_at, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      )
      .bind(
        `${shopId}-${service.id}`,
        shopId,
        service.name,
        service.duration,
        dollarsToCents(service.price),
        service.note,
        null,
        1,
        index,
        timestamp,
        timestamp,
      )
      .run();
  }

  return getShop(db, shopId);
};

const createClient = async (db, shopId, payload) => {
  await ensureShop(db, shopId);
  const clientId = String(payload.id || id("client"));
  const timestamp = now();
  const clientName = requireText(payload, "clientName", "Client name");

  await db
    .prepare(
      `
      INSERT INTO clients (id, shop_id, client_name, phone, email, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .bind(clientId, shopId, clientName, payload.phone || "", payload.email || "", payload.notes || "", timestamp, timestamp)
    .run();

  const pets = Array.isArray(payload.pets) ? payload.pets : [];
  for (const pet of pets) {
    await db
      .prepare(
        `
        INSERT INTO pets (id, shop_id, client_id, pet_name, breed, size, notes, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
      )
      .bind(
        String(pet.id || id("pet")),
        shopId,
        clientId,
        pet.petName || "Pet",
        pet.breed || "",
        pet.size || pet.petSize || "",
        pet.notes || "",
        timestamp,
        timestamp,
      )
      .run();
  }

  const clientRow = await db.prepare("SELECT * FROM clients WHERE id = ? AND shop_id = ?").bind(clientId, shopId).first();
  const { results: petRows } = await db.prepare("SELECT * FROM pets WHERE client_id = ? AND shop_id = ?").bind(clientId, shopId).all();
  return mapClient(clientRow, petRows.map(mapPet));
};

const findOrCreateClientAndPet = async (db, shopId, payload) => {
  let clientId = payload.clientId;
  let petId = payload.petId;
  const timestamp = now();

  if (!clientId) {
    const clientName = requireText(payload, "clientName", "Client name");
    const existingClient =
      payload.phone &&
      (await db.prepare("SELECT * FROM clients WHERE shop_id = ? AND phone = ?").bind(shopId, payload.phone).first());
    clientId = existingClient?.id || id("client");

    if (!existingClient) {
      await db
        .prepare(
          `
          INSERT INTO clients (id, shop_id, client_name, phone, email, notes, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `,
        )
        .bind(clientId, shopId, clientName, payload.phone || "", payload.email || "", "", timestamp, timestamp)
        .run();
    }
  }

  if (!petId) {
    const petName = requireText(payload, "petName", "Pet name");
    const existingPet = await db
      .prepare("SELECT * FROM pets WHERE shop_id = ? AND client_id = ? AND pet_name = ?")
      .bind(shopId, clientId, petName)
      .first();
    petId = existingPet?.id || id("pet");

    if (!existingPet) {
      await db
        .prepare(
          `
          INSERT INTO pets (id, shop_id, client_id, pet_name, breed, size, notes, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `,
        )
        .bind(
          petId,
          shopId,
          clientId,
          petName,
          payload.breed || "",
          payload.petSize || payload.size || "",
          payload.petNotes || "",
          timestamp,
          timestamp,
        )
        .run();
    }
  }

  return { clientId, petId };
};

const resolveServiceId = async (db, shopId, serviceId) => {
  const requestedServiceId = String(serviceId || "");
  const exact = await db
    .prepare("SELECT id FROM services WHERE shop_id = ? AND id = ?")
    .bind(shopId, requestedServiceId)
    .first();
  if (exact?.id) return exact.id;

  const shopScoped = await db
    .prepare("SELECT id FROM services WHERE shop_id = ? AND id = ?")
    .bind(shopId, `${shopId}-${requestedServiceId}`)
    .first();
  return shopScoped?.id || requestedServiceId;
};

const createBooking = async (db, shopId, payload) => {
  await ensureShop(db, shopId);
  const { clientId, petId } = await findOrCreateClientAndPet(db, shopId, payload);
  const bookingId = String(payload.id || id("booking"));
  const timestamp = now();
  const serviceId = await resolveServiceId(db, shopId, requireText(payload, "serviceId", "Service"));

  await db
    .prepare(
      `
      INSERT INTO bookings (
        id, shop_id, client_id, pet_id, service_id, scheduled_date, scheduled_time,
        groomer, status, source, notes, sms_opt_in, deposit_required_cents,
        deposit_status, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .bind(
      bookingId,
      shopId,
      clientId,
      petId,
      serviceId,
      requireText(payload, "date", "Date"),
      requireText(payload, "time", "Time"),
      payload.groomer || "Unassigned",
      payload.status || "Pending",
      payload.source || "customer",
      payload.notes || "",
      asBoolInt(payload.smsOptIn, true),
      dollarsToCents(payload.depositRequired || payload.depositAmount || 0),
      payload.depositStatus || "Not collected",
      timestamp,
      timestamp,
    )
    .run();

  const rows = await getBookings(db, shopId, new URL(`https://coatly.local/api?booking=${bookingId}`));
  return rows.find((booking) => booking.id === bookingId);
};

const updateBookingStatus = async (db, shopId, bookingId, payload) => {
  await ensureShop(db, shopId);
  const status = requireText(payload, "status", "Status");
  if (!bookingStatuses.has(status)) {
    return error("Unsupported booking status", 422);
  }

  await db
    .prepare("UPDATE bookings SET status = ?, updated_at = ? WHERE id = ? AND shop_id = ?")
    .bind(status, now(), bookingId, shopId)
    .run();

  return { id: bookingId, status };
};

const createService = async (db, shopId, payload) => {
  await ensureShop(db, shopId);
  const serviceId = String(payload.id || id("service"));
  const timestamp = now();

  await db
    .prepare(
      `
      INSERT INTO services (
        id, shop_id, name, duration_minutes, price_cents, note, deposit_cents,
        is_active, sort_order, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
    )
    .bind(
      serviceId,
      shopId,
      requireText(payload, "name", "Service name"),
      Number(payload.duration || payload.durationMinutes || 60),
      dollarsToCents(payload.price),
      payload.note || "",
      payload.depositAmount === undefined ? null : dollarsToCents(payload.depositAmount),
      asBoolInt(payload.isActive, true),
      Number(payload.sortOrder || 0),
      timestamp,
      timestamp,
    )
    .run();

  const row = await db.prepare("SELECT * FROM services WHERE id = ? AND shop_id = ?").bind(serviceId, shopId).first();
  return mapService(row);
};

const getBootstrap = async (db, shopId, request) => {
  const url = new URL(request.url);
  const shop = await ensureShop(db, shopId);
  const [settings, services, clients, bookings, waitlist] = await Promise.all([
    getSettings(db, shopId),
    getServices(db, shopId),
    getClients(db, shopId),
    getBookings(db, shopId, url),
    getWaitlist(db, shopId),
  ]);

  return { shop, settings, services, clients, bookings, waitlist };
};

const handleRequest = async (context) => {
  const { request } = context;
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: jsonHeaders });
  }

  const parts = routeParts(request);
  const db = parts[0] === "health" ? context.env.DB : requireDb(context);
  const url = new URL(request.url);

  if (request.method === "GET" && parts[0] === "health") {
    return json({ ok: true, databaseBound: Boolean(db), service: "coatly-api" });
  }

  if (request.method === "POST" && parts[0] === "shops" && parts.length === 1) {
    return json({ ok: true, shop: await createShop(db, await readJson(request)) }, { status: 201 });
  }

  if (parts[0] !== "shops" || !parts[1]) {
    return error("Route not found", 404);
  }

  const shopId = parts[1];
  const resource = parts[2];
  const resourceId = parts[3];
  const action = parts[4];

  if (request.method === "GET" && resource === "bootstrap") {
    return json({ ok: true, data: await getBootstrap(db, shopId, request) });
  }

  if (request.method === "GET" && resource === "services") {
    return json({ ok: true, services: await getServices(db, shopId) });
  }

  if (request.method === "POST" && resource === "services") {
    return json({ ok: true, service: await createService(db, shopId, await readJson(request)) }, { status: 201 });
  }

  if (request.method === "GET" && resource === "clients") {
    return json({ ok: true, clients: await getClients(db, shopId) });
  }

  if (request.method === "POST" && resource === "clients") {
    return json({ ok: true, client: await createClient(db, shopId, await readJson(request)) }, { status: 201 });
  }

  if (request.method === "GET" && resource === "bookings") {
    return json({ ok: true, bookings: await getBookings(db, shopId, url) });
  }

  if (request.method === "POST" && resource === "bookings") {
    return json({ ok: true, booking: await createBooking(db, shopId, await readJson(request)) }, { status: 201 });
  }

  if (request.method === "PATCH" && resource === "bookings" && resourceId && action === "status") {
    return json({ ok: true, booking: await updateBookingStatus(db, shopId, resourceId, await readJson(request)) });
  }

  return error("Route not found", 404);
};

export const onRequest = async (context) => {
  try {
    return await handleRequest(context);
  } catch (caught) {
    if (caught instanceof Response) {
      return caught;
    }
    return error("Unexpected API error", 500, caught?.message || String(caught));
  }
};
