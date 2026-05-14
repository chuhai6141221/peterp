const shopProfilesStorageKey = "coatlyShopProfiles";
const sessionStorageKey = "coatlySession";
const baseServicesStorageKey = "coatlyServices";
const baseAppointmentsStorageKey = "coatlyAppointments";
const baseClientsStorageKey = "coatlyClients";
const baseWaitlistStorageKey = "coatlyWaitlist";
const baseSettingsStorageKey = "coatlyBookingSettings";
const baseMessageLogStorageKey = "coatlyMessageLog";

const defaultShopProfiles = [
  {
    id: "shop-greenline",
    shopName: "Greenline Grooming",
    ownerName: "Avery Chen",
    email: "owner@greenlinegrooming.com",
    password: "demo123",
    phone: "(415) 555-0198",
    timezone: "America/Los_Angeles",
    onboardingComplete: true,
    smsOptInPolicy: true,
    createdAt: "2026-05-13",
  },
  {
    id: "shop-harbor",
    shopName: "Harbor Paw Spa",
    ownerName: "Mia Lawson",
    email: "mia@harborpawspa.com",
    password: "demo123",
    phone: "(206) 555-0162",
    timezone: "America/Los_Angeles",
    onboardingComplete: true,
    smsOptInPolicy: true,
    createdAt: "2026-05-13",
  },
];

const normalizeShopProfile = (profile, index) => ({
  id: profile.id || `shop-${Date.now()}-${index}`,
  shopName: profile.shopName || "New Grooming Shop",
  ownerName: profile.ownerName || "Shop owner",
  email: String(profile.email || `owner${index}@example.com`).toLowerCase(),
  password: profile.password || "demo123",
  phone: profile.phone || "",
  timezone: profile.timezone || "America/New_York",
  onboardingComplete: profile.onboardingComplete !== false,
  smsOptInPolicy: profile.smsOptInPolicy !== false,
  createdAt: profile.createdAt || new Date().toISOString().slice(0, 10),
});

const loadShopProfiles = () => {
  try {
    const savedProfiles = JSON.parse(localStorage.getItem(shopProfilesStorageKey));
    if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
      return savedProfiles.map(normalizeShopProfile);
    }
  } catch {
    localStorage.removeItem(shopProfilesStorageKey);
  }

  localStorage.setItem(shopProfilesStorageKey, JSON.stringify(defaultShopProfiles));
  return defaultShopProfiles.map(normalizeShopProfile);
};

let shopProfiles = loadShopProfiles();

const loadSessionShopId = () => {
  try {
    const session = JSON.parse(localStorage.getItem(sessionStorageKey));
    if (session?.shopId && shopProfiles.some((shop) => shop.id === session.shopId)) {
      return session.shopId;
    }
  } catch {
    localStorage.removeItem(sessionStorageKey);
  }
  return shopProfiles[0].id;
};

let activeShopId = loadSessionShopId();
let activeShopProfile = shopProfiles.find((shop) => shop.id === activeShopId) || shopProfiles[0];
const isDemoShop = activeShopId === "shop-greenline";

const scopedStorageKey = (key) => `${key}:${activeShopId}`;
const servicesStorageKey = scopedStorageKey(baseServicesStorageKey);
const appointmentsStorageKey = scopedStorageKey(baseAppointmentsStorageKey);
const clientsStorageKey = scopedStorageKey(baseClientsStorageKey);
const waitlistStorageKey = scopedStorageKey(baseWaitlistStorageKey);
const settingsStorageKey = scopedStorageKey(baseSettingsStorageKey);
const messageLogStorageKey = scopedStorageKey(baseMessageLogStorageKey);

const migrateLegacyStorageToActiveShop = () => {
  if (!isDemoShop) return;

  [
    [baseServicesStorageKey, servicesStorageKey],
    [baseAppointmentsStorageKey, appointmentsStorageKey],
    [baseClientsStorageKey, clientsStorageKey],
    [baseWaitlistStorageKey, waitlistStorageKey],
    [baseSettingsStorageKey, settingsStorageKey],
  ].forEach(([legacyKey, scopedKey]) => {
    const legacyValue = localStorage.getItem(legacyKey);
    if (legacyValue && !localStorage.getItem(scopedKey)) {
      localStorage.setItem(scopedKey, legacyValue);
    }
  });
};

migrateLegacyStorageToActiveShop();
const defaultHeroImage =
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1800&q=80";

const defaultSettings = {
  shopName: activeShopProfile.shopName || "Greenline Grooming",
  bookingLabel: "Online Booking",
  bookingTitle: "Book a calmer grooming day.",
  bookingDescription:
    "Choose a service, share a few pet details, and the shop will confirm your time by text.",
  ratingText: "4.9 Google",
  phoneDisplay: activeShopProfile.phone || "(415) 555-0198",
  phoneHref: activeShopProfile.phone ? `+${activeShopProfile.phone.replace(/\D/g, "")}` : "+14155550198",
  heroImage: defaultHeroImage,
  depositEnabled: true,
  depositAmount: 25,
  showAvailability: true,
  confirmationNote: "The shop confirms by text.",
  smsEnabled: true,
  smsReminderHours: 24,
  smsPickupEnabled: true,
  smsTemplate:
    "Hi {client}, reminder: {pet} has {service} at {time} with {shop}. Reply STOP to opt out.",
  smsOptOutText: "Reply STOP to opt out.",
};

const loadSettings = () => {
  try {
    const savedSettings = JSON.parse(localStorage.getItem(settingsStorageKey));
    if (savedSettings && typeof savedSettings === "object") {
      return {
        ...defaultSettings,
        ...savedSettings,
        depositEnabled: savedSettings.depositEnabled !== false,
        depositAmount: Number(savedSettings.depositAmount) || defaultSettings.depositAmount,
        showAvailability: savedSettings.showAvailability !== false,
        smsEnabled: savedSettings.smsEnabled !== false,
        smsReminderHours: Number(savedSettings.smsReminderHours) || defaultSettings.smsReminderHours,
        smsPickupEnabled: savedSettings.smsPickupEnabled !== false,
      };
    }
  } catch {
    localStorage.removeItem(settingsStorageKey);
  }

  return { ...defaultSettings };
};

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

const loadServices = () => {
  try {
    const savedServices = JSON.parse(localStorage.getItem(servicesStorageKey));
    if (Array.isArray(savedServices) && savedServices.length > 0) {
      return savedServices.map((service, index) => ({
        id: service.id || `service-${index}`,
        name: service.name || "Untitled service",
        duration: Number(service.duration) || 60,
        price: Number(service.price) || 0,
        note: service.note || "Service description",
      }));
    }
  } catch {
    localStorage.removeItem(servicesStorageKey);
  }

  return defaultServices.map((service) => ({ ...service }));
};

let services = loadServices();
let shopSettings = loadSettings();

const groomers = ["Avery", "Jordan", "Mina", "Theo"];

const appointmentTimes = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:30",
  "13:00",
  "13:30",
  "14:00",
  "15:30",
  "16:00",
];

const defaultAppointments = [
  {
    id: 1,
    date: "2026-05-13",
    time: "09:00",
    clientName: "Nora Hayes",
    phone: "(415) 555-0134",
    petName: "Luna",
    breed: "Corgi",
    serviceId: "bath",
    petSize: "Medium",
    groomer: "Avery",
    status: "Confirmed",
    notes: "Avoid chicken treats",
  },
  {
    id: 2,
    date: "2026-05-13",
    time: "11:30",
    clientName: "Marcus Lee",
    phone: "(415) 555-0181",
    petName: "Bean",
    breed: "French Bulldog",
    serviceId: "nails",
    petSize: "Small",
    groomer: "Mina",
    status: "Ready",
    notes: "Text on pickup",
  },
  {
    id: 3,
    date: "2026-05-13",
    time: "14:00",
    clientName: "Harper Stone",
    phone: "(415) 555-0198",
    petName: "Milo",
    breed: "Mini Goldendoodle",
    serviceId: "full-groom",
    petSize: "Medium",
    groomer: "Jordan",
    status: "In Progress",
    notes: "Sensitive paws",
  },
  {
    id: 4,
    date: "2026-05-14",
    time: "10:00",
    clientName: "Amelia Brooks",
    phone: "(415) 555-0177",
    petName: "Scout",
    breed: "Australian Shepherd",
    serviceId: "deshed",
    petSize: "Large",
    groomer: "Theo",
    status: "Pending",
    notes: "First visit",
  },
  {
    id: 5,
    date: "2026-05-15",
    time: "13:30",
    clientName: "Diego Ramirez",
    phone: "(415) 555-0149",
    petName: "Olive",
    breed: "Shih Tzu",
    serviceId: "full-groom",
    petSize: "Small",
    groomer: "Avery",
    status: "Confirmed",
    notes: "Short summer cut",
  },
  {
    id: 6,
    date: "2026-05-06",
    time: "15:30",
    clientName: "Nora Hayes",
    phone: "(415) 555-0134",
    petName: "Luna",
    breed: "Corgi",
    serviceId: "deshed",
    petSize: "Medium",
    groomer: "Theo",
    status: "Completed",
    notes: "Heavy seasonal coat. Rebook in six weeks.",
  },
  {
    id: 7,
    date: "2026-04-29",
    time: "10:30",
    clientName: "Marcus Lee",
    phone: "(415) 555-0181",
    petName: "Bean",
    breed: "French Bulldog",
    serviceId: "bath",
    petSize: "Small",
    groomer: "Mina",
    status: "Completed",
    notes: "Medicated shampoo, no fragrance.",
  },
];

const loadAppointments = () => {
  try {
    const savedAppointments = JSON.parse(localStorage.getItem(appointmentsStorageKey));
    if (Array.isArray(savedAppointments)) {
      return savedAppointments.map((appointment, index) => ({
        id: Number(appointment.id) || Date.now() + index,
        date: appointment.date || today,
        time: appointment.time || "09:00",
        clientName: appointment.clientName || "New client",
        phone: appointment.phone || "",
        petName: appointment.petName || "Pet",
        breed: appointment.breed || "Unknown breed",
        serviceId: appointment.serviceId || services[0].id,
        petSize: appointment.petSize || "Medium",
        groomer: appointment.groomer || "Unassigned",
        status: appointment.status || "Pending",
        notes: appointment.notes || "",
        smsOptIn: appointment.smsOptIn !== false,
      }));
    }
  } catch {
    localStorage.removeItem(appointmentsStorageKey);
  }

  return isDemoShop ? defaultAppointments.map((appointment) => ({ smsOptIn: true, ...appointment })) : [];
};

const normalizePet = (pet, index, clientId) => ({
  id: pet.id || `${clientId}-pet-${index}`,
  petName: pet.petName || "New pet",
  breed: pet.breed || "Unknown breed",
  size: pet.size || pet.petSize || "Medium",
  notes: pet.notes || "",
});

const normalizeClient = (client, index) => {
  const clientId = client.id || `client-${index}`;
  return {
    id: clientId,
    clientName: client.clientName || "New client",
    phone: client.phone || "",
    email: client.email || "",
    notes: client.notes || "",
    smsOptIn: client.smsOptIn === true,
    pets: Array.isArray(client.pets)
      ? client.pets.map((pet, petIndex) => normalizePet(pet, petIndex, clientId))
      : [],
  };
};

const buildClientsFromAppointments = (sourceAppointments) => {
  const profiles = new Map();
  sourceAppointments.forEach((appointment, index) => {
    const key = appointment.phone || appointment.clientName || `client-${index}`;
    if (!profiles.has(key)) {
      profiles.set(key, {
        id: `client-${index}`,
        clientName: appointment.clientName || "New client",
        phone: appointment.phone || "",
        email: "",
        notes: "",
        smsOptIn: appointment.smsOptIn === true,
        pets: [],
      });
    }

    const profile = profiles.get(key);
    const existingPet = profile.pets.find(
      (pet) => pet.petName.toLowerCase() === String(appointment.petName).toLowerCase(),
    );
    if (!existingPet) {
      profile.pets.push({
        id: `${profile.id}-pet-${profile.pets.length}`,
        petName: appointment.petName || "Pet",
        breed: appointment.breed || "Unknown breed",
        size: appointment.petSize || "Medium",
        notes: appointment.notes || "",
      });
    }
  });

  return Array.from(profiles.values());
};

const loadClients = () => {
  try {
    const savedClients = JSON.parse(localStorage.getItem(clientsStorageKey));
    if (Array.isArray(savedClients)) {
      return savedClients.map(normalizeClient);
    }
  } catch {
    localStorage.removeItem(clientsStorageKey);
  }

  return buildClientsFromAppointments(Array.isArray(appointments) ? appointments : isDemoShop ? defaultAppointments : []);
};

const defaultWaitlist = [
  {
    id: "wait-poppy",
    petName: "Poppy",
    breed: "Cavapoo",
    preference: "Friday afternoon",
    serviceId: "full-groom",
    petSize: "Small",
  },
  {
    id: "wait-max",
    petName: "Max",
    breed: "Lab mix",
    preference: "Any morning",
    serviceId: "bath",
    petSize: "Large",
  },
  {
    id: "wait-rosie",
    petName: "Rosie",
    breed: "Toy Poodle",
    preference: "Mina only",
    serviceId: "full-groom",
    petSize: "Small",
    groomer: "Mina",
  },
  {
    id: "wait-tank",
    petName: "Tank",
    breed: "Bulldog",
    preference: "Nail trim",
    serviceId: "nails",
    petSize: "Medium",
  },
];

const normalizeWaitlistItem = (item, index) => {
  const fromArray = Array.isArray(item);
  const petName = fromArray ? item[0] : item.petName || item.pet || "Waitlist pet";
  const breed = fromArray ? item[1] : item.breed || "Unknown breed";
  const preference = fromArray ? item[2] : item.preference || item.notes || "Flexible";

  return {
    id: item.id || `wait-${index}-${Date.now()}`,
    clientName: item.clientName || `${petName}'s owner`,
    phone: item.phone || "",
    petName,
    breed,
    preference,
    serviceId: item.serviceId || services[0]?.id,
    petSize: item.petSize || item.size || "Medium",
    groomer: item.groomer || groomers[0],
  };
};

const loadWaitlist = () => {
  try {
    const savedWaitlist = JSON.parse(localStorage.getItem(waitlistStorageKey));
    if (Array.isArray(savedWaitlist)) {
      return savedWaitlist.map(normalizeWaitlistItem);
    }
  } catch {
    localStorage.removeItem(waitlistStorageKey);
  }

  return isDemoShop ? defaultWaitlist.map(normalizeWaitlistItem) : [];
};

const stripDemoDataFromNewShop = () => {
  if (isDemoShop) return;

  const demoAppointmentKeys = new Set(
    defaultAppointments.map(
      (appointment) =>
        `${appointment.date}|${appointment.time}|${appointment.clientName}|${appointment.phone}|${appointment.petName}`,
    ),
  );
  try {
    const savedAppointments = JSON.parse(localStorage.getItem(appointmentsStorageKey));
    if (Array.isArray(savedAppointments)) {
      const cleanedAppointments = savedAppointments.filter(
        (appointment) =>
          !demoAppointmentKeys.has(
            `${appointment.date}|${appointment.time}|${appointment.clientName}|${appointment.phone}|${appointment.petName}`,
          ),
      );
      if (cleanedAppointments.length !== savedAppointments.length) {
        localStorage.setItem(appointmentsStorageKey, JSON.stringify(cleanedAppointments));
      }
    }
  } catch {
    localStorage.removeItem(appointmentsStorageKey);
  }

  const demoClientPhones = new Set(defaultAppointments.map((appointment) => appointment.phone));
  try {
    const savedClients = JSON.parse(localStorage.getItem(clientsStorageKey));
    if (Array.isArray(savedClients)) {
      const cleanedClients = savedClients.filter((client) => !demoClientPhones.has(client.phone));
      if (cleanedClients.length !== savedClients.length) {
        localStorage.setItem(clientsStorageKey, JSON.stringify(cleanedClients));
      }
    }
  } catch {
    localStorage.removeItem(clientsStorageKey);
  }

  const demoWaitlistPets = new Set(defaultWaitlist.map((item) => item.petName));
  try {
    const savedWaitlist = JSON.parse(localStorage.getItem(waitlistStorageKey));
    if (Array.isArray(savedWaitlist)) {
      const cleanedWaitlist = savedWaitlist.filter((item) => !demoWaitlistPets.has(item.petName || item[0]));
      if (cleanedWaitlist.length !== savedWaitlist.length) {
        localStorage.setItem(waitlistStorageKey, JSON.stringify(cleanedWaitlist));
      }
    }
  } catch {
    localStorage.removeItem(waitlistStorageKey);
  }

  try {
    const savedSettings = JSON.parse(localStorage.getItem(settingsStorageKey));
    if (savedSettings?.shopName === "Greenline Grooming") {
      localStorage.setItem(
        settingsStorageKey,
        JSON.stringify({
          ...savedSettings,
          shopName: activeShopProfile.shopName,
          phoneDisplay: activeShopProfile.phone || savedSettings.phoneDisplay,
          phoneHref: activeShopProfile.phone ? `+${activeShopProfile.phone.replace(/\D/g, "")}` : savedSettings.phoneHref,
        }),
      );
    }
  } catch {
    localStorage.removeItem(settingsStorageKey);
  }
};

stripDemoDataFromNewShop();

const statusOrder = [
  "Pending",
  "Confirmed",
  "Checked-in",
  "In Progress",
  "Ready",
  "Completed",
  "Cancelled",
  "No-show",
];
const today = "2026-05-13";

let appointments = loadAppointments();
let clients = loadClients();
let waitlistItems = loadWaitlist();
let activeHistoryDateField = "";
let historyDatePickerMonth = null;

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    value,
  );

const formatTime = (time) => {
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return time || "TBD";
  }
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 4, 13, hour, minute));
};

const formatDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date || "No date";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(year, month - 1, day));
};

const parseDateValue = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const toDateValue = (year, month, day) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const historyDateEmptyLabels = {
  historyStartDate: "Any start date",
  historyEndDate: "Any end date",
};

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const normalizeSearch = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const onlyDigits = (value) => String(value || "").replace(/\D/g, "");

const fuzzyIncludes = (target, query) => {
  const normalizedTarget = normalizeSearch(target);
  const normalizedQuery = normalizeSearch(query);
  if (!normalizedQuery) return true;
  if (normalizedTarget.includes(normalizedQuery)) return true;

  let queryIndex = 0;
  for (const character of normalizedTarget) {
    if (character === normalizedQuery[queryIndex]) {
      queryIndex += 1;
    }
    if (queryIndex === normalizedQuery.length) return true;
  }
  return false;
};

const getServiceName = (service) => service.name.trim() || "Untitled service";
const getServiceDuration = (service) => Math.max(5, Number(service.duration) || 5);
const getServicePrice = (service) => Math.max(0, Number(service.price) || 0);

const serviceById = (id) => services.find((service) => service.id === id) || services[0];

const saveServices = () => {
  localStorage.setItem(servicesStorageKey, JSON.stringify(services));
};

const saveAppointments = () => {
  localStorage.setItem(appointmentsStorageKey, JSON.stringify(appointments));
};

const saveClients = () => {
  localStorage.setItem(clientsStorageKey, JSON.stringify(clients));
};

const saveWaitlist = () => {
  localStorage.setItem(waitlistStorageKey, JSON.stringify(waitlistItems));
};

const saveSettings = () => {
  localStorage.setItem(settingsStorageKey, JSON.stringify(shopSettings));
};

const saveShopProfiles = () => {
  localStorage.setItem(shopProfilesStorageKey, JSON.stringify(shopProfiles));
};

const setSessionShop = (shopId) => {
  localStorage.setItem(
    sessionStorageKey,
    JSON.stringify({
      shopId,
      signedInAt: new Date().toISOString(),
    }),
  );
};

const canUseApi = () => window.location.protocol === "http:" || window.location.protocol === "https:";

const apiRequest = async (path, options = {}) => {
  if (!canUseApi()) return null;
  try {
    const response = await fetch(path, {
      ...options,
      headers: {
        "content-type": "application/json",
        ...(options.headers || {}),
      },
    });
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
};

const syncShopToApi = async (shop) => {
  await apiRequest("/api/shops", {
    method: "POST",
    body: JSON.stringify(shop),
  });
};

const syncBookingToApi = async (appointment) => {
  await apiRequest(`/api/shops/${encodeURIComponent(activeShopId)}/bookings`, {
    method: "POST",
    body: JSON.stringify(appointment),
  });
};

const hydrateWorkspaceFromApi = async () => {
  if (!hasActiveSession()) return;
  const payload = await apiRequest(`/api/shops/${encodeURIComponent(activeShopId)}/bootstrap`);
  const data = payload?.data;
  if (!payload?.ok || !data) return;

  if (data.shop) {
    activeShopProfile = {
      ...activeShopProfile,
      shopName: data.shop.shopName || activeShopProfile.shopName,
      ownerName: data.shop.ownerName || activeShopProfile.ownerName,
      email: data.shop.email || activeShopProfile.email,
      phone: data.shop.phone || activeShopProfile.phone,
      timezone: data.shop.timezone || activeShopProfile.timezone,
    };
  }
  if (Array.isArray(data.services) && data.services.length > 0) {
    services = data.services;
    saveServices();
  }
  if (Array.isArray(data.bookings)) {
    appointments = data.bookings;
    saveAppointments();
  }
  if (Array.isArray(data.clients)) {
    clients = data.clients;
    saveClients();
  }
  if (Array.isArray(data.waitlist)) {
    waitlistItems = data.waitlist;
    saveWaitlist();
  }
  if (data.settings) {
    shopSettings = {
      ...shopSettings,
      ...data.settings,
    };
    saveSettings();
  }

  renderShopLabels();
  renderSelects();
  renderWaitlist();
  refresh();
};

const hasActiveSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem(sessionStorageKey));
    return Boolean(session?.shopId && shopProfiles.some((shop) => shop.id === session.shopId));
  } catch {
    return false;
  }
};

const slugifyShopId = (value) =>
  `shop-${String(value || "new-shop")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 32)}-${Date.now()}`;

const scopedStorageKeyForShop = (shopId, key) => `${key}:${shopId}`;

const defaultSettingsForShop = (shop) => ({
  ...defaultSettings,
  shopName: shop.shopName,
  phoneDisplay: shop.phone || defaultSettings.phoneDisplay,
  phoneHref: shop.phone ? `+${shop.phone.replace(/\D/g, "")}` : defaultSettings.phoneHref,
});

const seedNewShopWorkspace = (shop) => {
  localStorage.setItem(scopedStorageKeyForShop(shop.id, baseServicesStorageKey), JSON.stringify(defaultServices));
  localStorage.setItem(scopedStorageKeyForShop(shop.id, baseAppointmentsStorageKey), JSON.stringify([]));
  localStorage.setItem(scopedStorageKeyForShop(shop.id, baseClientsStorageKey), JSON.stringify([]));
  localStorage.setItem(scopedStorageKeyForShop(shop.id, baseWaitlistStorageKey), JSON.stringify([]));
  localStorage.setItem(
    scopedStorageKeyForShop(shop.id, baseSettingsStorageKey),
    JSON.stringify(defaultSettingsForShop(shop)),
  );
  localStorage.setItem(scopedStorageKeyForShop(shop.id, baseMessageLogStorageKey), JSON.stringify([]));
};

const renderShopSwitcher = () => {
  const switcher = document.getElementById("shopSwitcher");
  switcher.innerHTML = shopProfiles
    .map(
      (shop) =>
        `<option value="${shop.id}" ${shop.id === activeShopId ? "selected" : ""}>${escapeHtml(
          shop.shopName,
        )}</option>`,
    )
    .join("");
};

const applyAuthState = () => {
  document.body.classList.toggle("auth-locked", !hasActiveSession());
  renderShopSwitcher();
};

const renderShopLabels = () => {
  document.getElementById("dashboardHeading").textContent = `Today at ${shopSettings.shopName}`;
};

const updateDepositPreview = () => {
  document.getElementById("depositPreview").textContent = shopSettings.depositEnabled
    ? `${formatCurrency(shopSettings.depositAmount)} deposit`
    : "No deposit";
};

const getClientStats = (client) => {
  const clientAppointments = appointments.filter((appointment) => {
    if (client.phone && appointment.phone === client.phone) return true;
    return appointment.clientName === client.clientName;
  });

  return {
    visits: clientAppointments.length,
    revenue: clientAppointments.reduce(
      (sum, appointment) => sum + getServicePrice(serviceById(appointment.serviceId)),
      0,
    ),
  };
};

const upsertClientFromAppointment = (appointment) => {
  let client = clients.find((item) => item.phone === appointment.phone && appointment.phone);
  if (!client) {
    client = clients.find((item) => item.clientName === appointment.clientName && !item.phone);
  }
  if (!client) {
    client = {
      id: `client-${Date.now()}`,
      clientName: appointment.clientName,
      phone: appointment.phone,
      email: "",
      notes: "",
      smsOptIn: appointment.smsOptIn === true,
      pets: [],
    };
    clients = [client, ...clients];
  } else {
    client.clientName = appointment.clientName || client.clientName;
    client.phone = appointment.phone || client.phone;
    client.smsOptIn = client.smsOptIn || appointment.smsOptIn === true;
  }

  const pet = client.pets.find(
    (item) => item.petName.toLowerCase() === String(appointment.petName).toLowerCase(),
  );
  if (pet) {
    pet.breed = appointment.breed || pet.breed;
    pet.size = appointment.petSize || pet.size;
    pet.notes = pet.notes || appointment.notes || "";
  } else {
    client.pets.push({
      id: `${client.id}-pet-${Date.now()}`,
      petName: appointment.petName || "Pet",
      breed: appointment.breed || "Unknown breed",
      size: appointment.petSize || "Medium",
      notes: appointment.notes || "",
    });
  }

  saveClients();
};

const syncClientCardFromDom = (card) => {
  const client = clients.find((item) => item.id === card?.dataset.clientId);
  if (!client) return;

  card.querySelectorAll("[data-client-field]").forEach((input) => {
    client[input.dataset.clientField] = input.type === "checkbox" ? input.checked : input.value;
  });
  card.querySelectorAll("[data-pet-field]").forEach((input) => {
    const pet = client.pets.find((item) => item.id === input.dataset.petId);
    if (pet) {
      pet[input.dataset.petField] = input.value;
    }
  });
  client.clientName = client.clientName.trim() || "New client";
  saveClients();
};

const clientMatchesQuery = (client, query) => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return true;
  const queryDigits = onlyDigits(trimmedQuery);
  const phoneDigits = onlyDigits(client.phone);
  const fields = [
    client.clientName,
    client.phone,
    client.email,
    client.notes,
    ...client.pets.flatMap((pet) => [pet.petName, pet.breed, pet.size, pet.notes]),
  ];

  return (
    fields.some((field) => fuzzyIncludes(field, trimmedQuery)) ||
    (queryDigits.length > 0 && (phoneDigits.includes(queryDigits) || phoneDigits.endsWith(queryDigits)))
  );
};

const appointmentMatchesQuery = (appointment, query) => {
  const queryDigits = onlyDigits(query);
  const phoneDigits = onlyDigits(appointment.phone);
  const fields = [
    appointment.clientName,
    appointment.phone,
    appointment.petName,
    appointment.breed,
    appointment.notes,
    appointment.groomer,
    appointment.status,
    getServiceName(serviceById(appointment.serviceId)),
  ];

  return (
    fields.some((field) => fuzzyIncludes(field, query)) ||
    (queryDigits.length > 0 && (phoneDigits.includes(queryDigits) || phoneDigits.endsWith(queryDigits)))
  );
};

const getClientPetMatches = (query, limit = 8) => {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return [];

  const matches = [];
  clients.forEach((client) => {
    const clientLevelMatch = clientMatchesQuery(client, trimmedQuery);
    const pets = client.pets.length > 0 ? client.pets : [null];

    pets.forEach((pet) => {
      const petMatch = pet
        ? [pet.petName, pet.breed, pet.size, pet.notes].some((field) => fuzzyIncludes(field, trimmedQuery))
        : false;
      if (clientLevelMatch || petMatch) {
        matches.push({ client, pet });
      }
    });
  });

  return matches.slice(0, limit);
};

const fillBookingFromClient = (clientId, petId) => {
  const client = clients.find((item) => item.id === clientId);
  if (!client) return;

  const pet = client.pets.find((item) => item.id === petId) || client.pets[0];
  const form = document.getElementById("bookingForm");
  form.elements.clientName.value = client.clientName;
  form.elements.phone.value = client.phone;
  form.elements.petName.value = pet?.petName || "";
  form.elements.breed.value = pet?.breed || "";
  form.elements.petSize.value = pet?.size || "Medium";
  form.elements.notes.value = [client.notes, pet?.notes].filter(Boolean).join(" · ");
  document.getElementById("bookingLookup").value = `${client.clientName}${pet ? ` · ${pet.petName}` : ""}`;
  document.getElementById("bookingLookupResults").innerHTML = "";
  setView("dashboard");
  form.elements.serviceId.focus();
};

const getActiveScheduleDate = () => document.querySelector("[data-filter-day].active")?.dataset.filterDay || today;

const getNextAvailableTime = (date) =>
  appointmentTimes.find(
    (time) => !appointments.some((appointment) => appointment.date === date && appointment.time === time),
  ) || appointmentTimes.at(-1);

const addWaitlistToSchedule = (waitlistId) => {
  const item = waitlistItems.find((entry) => entry.id === waitlistId);
  if (!item) return;

  const date = getActiveScheduleDate();
  const time = getNextAvailableTime(date);
  const service = serviceById(item.serviceId);
  const appointment = {
    id: Date.now(),
    date,
    time,
    clientName: item.clientName,
    phone: item.phone,
    petName: item.petName,
    breed: item.breed,
    serviceId: service.id,
    petSize: item.petSize,
    groomer: item.groomer || groomers[0],
    status: "Pending",
    notes: `Waitlist request: ${item.preference}`,
    smsOptIn: false,
  };

  appointments = [appointment, ...appointments];
  waitlistItems = waitlistItems.filter((entry) => entry.id !== waitlistId);
  saveAppointments();
  saveWaitlist();
  upsertClientFromAppointment(appointment);
  renderWaitlist();
  refresh();
  showToast(`${appointment.petName} added to ${formatTime(time)} on the schedule.`);
};

const renderBookingLookupResults = (query) => {
  const results = document.getElementById("bookingLookupResults");
  const matches = getClientPetMatches(query);
  if (!query.trim()) {
    results.innerHTML = "";
    return;
  }

  results.innerHTML =
    matches
      .map(({ client, pet }) => {
        const label = pet ? `${client.clientName} · ${pet.petName}` : client.clientName;
        const details = [
          client.phone,
          client.email,
          pet?.breed,
          pet?.notes || client.notes,
        ]
          .filter(Boolean)
          .join(" · ");
        return `
          <button type="button" class="lookup-result" data-lookup-client="${client.id}" data-lookup-pet="${
            pet?.id || ""
          }">
            <strong>${escapeHtml(label)}</strong>
            <span>${escapeHtml(details || "Client profile")}</span>
          </button>
        `;
      })
      .join("") || `<div class="lookup-empty">No matching client or pet.</div>`;
};

const setDefaultDates = () => {
  document.querySelectorAll('input[type="date"]:not([data-history-filter])').forEach((input) => {
    input.value = today;
  });
};

const setView = (viewId) => {
  document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.remove("active"));
  document.getElementById(viewId).classList.add("active");
  document.querySelector(`[data-view="${viewId}"]`)?.classList.add("active");
  document.getElementById("viewTitle").textContent =
    document.querySelector(`[data-view="${viewId}"]`)?.textContent.trim().replace(/^\d+/, "").trim() ||
    "Dashboard";
  if (viewId === "clients") {
    renderClients(document.getElementById("globalSearch").value.trim());
  }
  if (viewId === "history") {
    renderHistory();
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const showToast = (message) => {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
};

const renderSelects = () => {
  const serviceSelect = document.getElementById("serviceSelect");
  const groomerSelect = document.getElementById("groomerSelect");
  const timeSelect = document.getElementById("timeSelect");
  const previousService = serviceSelect.value;
  const previousGroomer = groomerSelect.value;
  const previousTime = timeSelect.value;
  const serviceOptions = services
    .map(
      (service) =>
        `<option value="${service.id}">${escapeHtml(getServiceName(service))} · ${getServiceDuration(
          service,
        )} min</option>`,
    )
    .join("");
  serviceSelect.innerHTML = serviceOptions;
  serviceSelect.value = services.some((service) => service.id === previousService)
    ? previousService
    : services[0].id;

  groomerSelect.innerHTML = groomers.map((groomer) => `<option>${groomer}</option>`).join("");
  groomerSelect.value = groomers.includes(previousGroomer) ? previousGroomer : groomers[0];

  timeSelect.innerHTML = appointmentTimes
    .map((time) => `<option value="${time}">${formatTime(time)}</option>`)
    .join("");
  timeSelect.value = previousTime || "09:00";
  updateDepositPreview();
};

const renderMetrics = () => {
  const todayAppointments = appointments.filter((appointment) => appointment.date === today);
  const dailyRevenue = todayAppointments.reduce(
    (sum, appointment) => sum + getServicePrice(serviceById(appointment.serviceId)),
    0,
  );
  const confirmed = appointments.filter((appointment) => appointment.status === "Confirmed").length;
  const metrics = [
    ["Today", todayAppointments.length, "appointments booked"],
    ["Revenue", formatCurrency(dailyRevenue), "scheduled service value"],
    ["Confirmed", `${Math.round((confirmed / appointments.length) * 100)}%`, "booking confidence"],
    ["Reviews", "4.9", "Google average"],
  ];

  document.getElementById("metricGrid").innerHTML = metrics
    .map(
      ([label, value, sublabel]) => `
        <article class="metric-card">
          <div>
            <span class="eyebrow">${label}</span>
            <strong>${value}</strong>
          </div>
          <div class="metric-badge" aria-hidden="true"></div>
          <span>${sublabel}</span>
        </article>
      `,
    )
    .join("");
};

const getAppointmentMarkup = (appointment) => {
  const service = serviceById(appointment.serviceId);
  const statusClass = appointment.status.toLowerCase().replace(/\s+/g, "-");

  return `
    <article class="appointment-row" data-appointment-id="${appointment.id}">
      <div class="appointment-main">
        <div class="time-chip">${formatTime(appointment.time)}</div>
        <div class="appointment-copy">
          <strong>${escapeHtml(appointment.petName)} · ${escapeHtml(getServiceName(service))}</strong>
          <span>${escapeHtml(appointment.clientName)} · ${escapeHtml(appointment.breed)} · ${escapeHtml(
            appointment.groomer,
          )}</span>
        </div>
      </div>
      <div class="appointment-actions">
        <select class="status-select ${statusClass}" data-appointment-status="${appointment.id}" aria-label="Status for ${escapeHtml(
          appointment.petName,
        )}">
          ${statusOrder
            .map(
              (status) =>
                `<option value="${status}" ${appointment.status === status ? "selected" : ""}>${status}</option>`,
            )
            .join("")}
        </select>
      </div>
    </article>
  `;
};

const renderTodayAppointments = () => {
  const todayAppointments = appointments
    .filter((appointment) => appointment.date === today)
    .sort((a, b) => a.time.localeCompare(b.time));

  document.getElementById("todayAppointments").innerHTML =
    todayAppointments.map(getAppointmentMarkup).join("") ||
    `<p class="empty-state">No appointments today.</p>`;
};

const renderCalendarFilters = () => {
  const days = [
    ["2026-05-13", "Wed"],
    ["2026-05-14", "Thu"],
    ["2026-05-15", "Fri"],
    ["2026-05-16", "Sat"],
  ];

  document.getElementById("dayFilters").innerHTML = days
    .map(
      ([date, label], index) =>
        `<button type="button" class="${index === 0 ? "active" : ""}" data-filter-day="${date}">${label}</button>`,
    )
    .join("");
};

const renderCalendar = (date = today) => {
  const dayAppointments = appointments
    .filter((appointment) => appointment.date === date)
    .sort((a, b) => a.time.localeCompare(b.time));

  document.getElementById("calendarTimeline").innerHTML =
    dayAppointments
      .map(
        (appointment) => {
          const service = serviceById(appointment.serviceId);
          return `
            <div class="timeline-row">
              <div class="timeline-hour">${formatTime(appointment.time)}</div>
              <div class="timeline-card">
                <strong>${escapeHtml(appointment.petName)} with ${escapeHtml(appointment.groomer)}</strong>
                <span>${escapeHtml(getServiceName(service))} · ${getServiceDuration(service)} min · ${escapeHtml(
                  appointment.clientName,
                )}</span>
                <span>${escapeHtml(appointment.notes)}</span>
                <select class="status-select ${appointment.status
                  .toLowerCase()
                  .replace(/\s+/g, "-")}" data-appointment-status="${appointment.id}" aria-label="Status for ${escapeHtml(
                    appointment.petName,
                  )}">
                  ${statusOrder
                    .map(
                      (status) =>
                        `<option value="${status}" ${
                          appointment.status === status ? "selected" : ""
                        }>${status}</option>`,
                    )
                    .join("")}
                </select>
              </div>
            </div>
          `;
        },
      )
      .join("") || `<p class="empty-state">No appointments on this day.</p>`;
};

const renderWaitlist = () => {
  document.getElementById("waitlistCount").textContent = `${waitlistItems.length} pet${
    waitlistItems.length === 1 ? "" : "s"
  }`;
  document.getElementById("waitlist").innerHTML = waitlistItems
    .map(
      ({ id, petName, breed, preference }) => `
        <article class="waitlist-row">
          <div>
            <strong>${escapeHtml(petName)}</strong>
            <span>${escapeHtml(breed)} · ${escapeHtml(preference)}</span>
          </div>
          <button class="icon-button" type="button" data-add-waitlist="${id}" aria-label="Add ${escapeHtml(
            petName,
          )} to schedule" title="Add to schedule">+</button>
        </article>
      `,
    )
    .join("") || `<p class="empty-state">No pets waiting.</p>`;
};

const renderHistoryStatusOptions = () => {
  const statusSelect = document.getElementById("historyStatus");
  const previousStatus = statusSelect.value || "all";
  statusSelect.innerHTML = [
    `<option value="all">All statuses</option>`,
    ...statusOrder.map((status) => `<option value="${status}">${status}</option>`),
  ].join("");
  statusSelect.value = statusOrder.includes(previousStatus) ? previousStatus : "all";
};

const renderHistoryDateDisplays = () => {
  Object.entries(historyDateEmptyLabels).forEach(([fieldId, emptyLabel]) => {
    const input = document.getElementById(fieldId);
    const display = document.querySelector(`[data-date-display="${fieldId}"]`);
    if (display) {
      display.textContent = input?.value ? formatDate(input.value) : emptyLabel;
    }
  });
};

const closeHistoryDatePicker = () => {
  const picker = document.getElementById("historyDatePicker");
  picker.hidden = true;
  document.querySelectorAll("[data-date-picker-trigger]").forEach((button) => {
    button.setAttribute("aria-expanded", "false");
  });
};

const renderHistoryDatePicker = () => {
  if (!activeHistoryDateField || !historyDatePickerMonth) return;

  const year = historyDatePickerMonth.getFullYear();
  const month = historyDatePickerMonth.getMonth();
  const selectedValue = document.getElementById(activeHistoryDateField).value;
  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(historyDatePickerMonth);
  const firstDay = new Date(year, month, 1).getDay();
  const lastDay = new Date(year, month + 1, 0).getDate();
  const blanks = Array.from({ length: firstDay }, () => `<span class="date-picker-empty"></span>`).join("");
  const days = Array.from({ length: lastDay }, (_, index) => {
    const day = index + 1;
    const dateValue = toDateValue(year, month, day);
    return `
      <button
        class="date-picker-day ${dateValue === selectedValue ? "selected" : ""} ${
          dateValue === today ? "today" : ""
        }"
        type="button"
        data-date-value="${dateValue}"
        aria-label="${formatDate(dateValue)}"
      >
        ${day}
      </button>
    `;
  }).join("");

  document.getElementById("datePickerMonth").textContent = monthLabel;
  document.getElementById("datePickerGrid").innerHTML = blanks + days;
};

const openHistoryDatePicker = (fieldId, trigger) => {
  activeHistoryDateField = fieldId;
  const selectedDate = parseDateValue(document.getElementById(fieldId).value) || parseDateValue(today);
  historyDatePickerMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  renderHistoryDatePicker();

  const picker = document.getElementById("historyDatePicker");
  const filterPanel = picker.closest(".history-filters");
  const triggerRect = trigger.getBoundingClientRect();
  const panelRect = filterPanel.getBoundingClientRect();
  const maxLeft = Math.max(0, panelRect.width - 320);
  picker.style.left = `${Math.min(Math.max(0, triggerRect.left - panelRect.left), maxLeft)}px`;
  picker.style.top = `${triggerRect.bottom - panelRect.top + 8}px`;
  picker.hidden = false;
  document.querySelectorAll("[data-date-picker-trigger]").forEach((button) => {
    button.setAttribute("aria-expanded", String(button === trigger));
  });
};

const setHistoryDateValue = (value) => {
  if (!activeHistoryDateField) return;
  document.getElementById(activeHistoryDateField).value = value;
  renderHistoryDateDisplays();
  closeHistoryDatePicker();
  renderHistory();
};

const getHistoryFilters = () => ({
  startDate: document.getElementById("historyStartDate").value,
  endDate: document.getElementById("historyEndDate").value,
  query: document.getElementById("historySearch").value.trim(),
  timeOfDay: document.getElementById("historyTimeOfDay").value,
  status: document.getElementById("historyStatus").value,
});

const appointmentMatchesTimeOfDay = (appointment, timeOfDay) => {
  if (timeOfDay === "all") return true;
  const hour = Number(String(appointment.time).slice(0, 2));
  if (Number.isNaN(hour)) return true;
  if (timeOfDay === "morning") return hour < 12;
  if (timeOfDay === "afternoon") return hour >= 12 && hour < 16;
  if (timeOfDay === "late") return hour >= 16;
  return true;
};

const appointmentMatchesHistoryFilters = (appointment, filters) => {
  if (filters.startDate && appointment.date < filters.startDate) return false;
  if (filters.endDate && appointment.date > filters.endDate) return false;
  if (filters.status !== "all" && appointment.status !== filters.status) return false;
  if (!appointmentMatchesTimeOfDay(appointment, filters.timeOfDay)) return false;
  if (filters.query && !appointmentMatchesQuery(appointment, filters.query)) return false;
  return true;
};

const renderHistory = () => {
  const filters = getHistoryFilters();
  const records = appointments
    .filter((appointment) => appointmentMatchesHistoryFilters(appointment, filters))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  const totalValue = records.reduce(
    (sum, appointment) => sum + getServicePrice(serviceById(appointment.serviceId)),
    0,
  );
  const uniquePets = new Set(records.map((appointment) => `${appointment.clientName}:${appointment.petName}`));
  const completed = records.filter((appointment) => appointment.status === "Completed").length;

  document.getElementById("historyCount").textContent = `${records.length} record${
    records.length === 1 ? "" : "s"
  }`;
  document.getElementById("historyRevenue").textContent = `${formatCurrency(totalValue)} value`;
  document.getElementById("historyMetricGrid").innerHTML = [
    ["Records", records.length, "matching service visits"],
    ["Value", formatCurrency(totalValue), "scheduled service value"],
    ["Completed", completed, "finished appointments"],
    ["Pets", uniquePets.size, "unique client pets"],
  ]
    .map(
      ([label, value, sublabel]) => `
        <article class="metric-card">
          <div>
            <span class="eyebrow">${label}</span>
            <strong>${value}</strong>
          </div>
          <div class="metric-badge" aria-hidden="true"></div>
          <span>${sublabel}</span>
        </article>
      `,
    )
    .join("");

  document.getElementById("historyList").innerHTML =
    records
      .map((appointment) => {
        const service = serviceById(appointment.serviceId);
        const statusClass = appointment.status.toLowerCase().replace(/\s+/g, "-");
        return `
          <article class="history-row" data-appointment-id="${appointment.id}">
            <div class="history-date">
              <strong>${formatDate(appointment.date)}</strong>
              <span>${formatTime(appointment.time)}</span>
            </div>
            <div class="history-copy">
              <strong>${escapeHtml(appointment.petName)} · ${escapeHtml(getServiceName(service))}</strong>
              <span>${escapeHtml(appointment.clientName)} · ${escapeHtml(appointment.phone || "No phone")}</span>
              <span>${escapeHtml(appointment.breed)} · ${escapeHtml(appointment.groomer)} · ${escapeHtml(
                appointment.notes || "No notes",
              )}</span>
            </div>
            <div class="history-side">
              <strong>${formatCurrency(getServicePrice(service))}</strong>
              <select class="status-select ${statusClass}" data-appointment-status="${appointment.id}" aria-label="Status for ${escapeHtml(
                appointment.petName,
              )}">
                ${statusOrder
                  .map(
                    (status) =>
                      `<option value="${status}" ${
                        appointment.status === status ? "selected" : ""
                      }>${status}</option>`,
                  )
                  .join("")}
              </select>
            </div>
          </article>
        `;
      })
      .join("") || `<p class="empty-state">No service history matches these filters.</p>`;
};

const buildSmsPreview = (appointment) => {
  const service = serviceById(appointment.serviceId);
  return String(shopSettings.smsTemplate || defaultSettings.smsTemplate)
    .replaceAll("{client}", appointment.clientName || "client")
    .replaceAll("{pet}", appointment.petName || "pet")
    .replaceAll("{service}", getServiceName(service))
    .replaceAll("{time}", `${formatDate(appointment.date)} at ${formatTime(appointment.time)}`)
    .replaceAll("{shop}", shopSettings.shopName);
};

const loadMessageLog = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(messageLogStorageKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    localStorage.removeItem(messageLogStorageKey);
  }
  return [];
};

const saveMessageLog = (log) => {
  localStorage.setItem(messageLogStorageKey, JSON.stringify(log));
};

const renderMessageQueue = () => {
  const queue = appointments
    .filter((appointment) => !["Completed", "Cancelled", "No-show"].includes(appointment.status))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))
    .slice(0, 8);
  const readyCount = queue.filter((appointment) => appointment.smsOptIn && shopSettings.smsEnabled).length;

  document.getElementById("messageQueueCount").textContent = `${readyCount} ready`;
  document.getElementById("messageQueue").innerHTML =
    queue
      .map((appointment) => {
        const canSend = appointment.smsOptIn && shopSettings.smsEnabled;
        const disabledReason = shopSettings.smsEnabled ? "No SMS consent" : "SMS disabled";
        return `
          <article class="message-row">
            <div>
              <strong>${escapeHtml(appointment.petName)} · ${escapeHtml(appointment.clientName)}</strong>
              <span>${escapeHtml(formatDate(appointment.date))} · ${escapeHtml(formatTime(appointment.time))}</span>
              <span>${escapeHtml(canSend ? buildSmsPreview(appointment) : disabledReason)}</span>
            </div>
            <button class="ghost-button compact-button" type="button" data-send-reminder="${
              appointment.id
            }" ${canSend ? "" : "disabled"}>
              Send test
            </button>
          </article>
        `;
      })
      .join("") || `<p class="empty-state">No upcoming reminders.</p>`;
};

const renderClients = (query = "") => {
  const visibleClients = clients.filter((client) => clientMatchesQuery(client, query));
  document.getElementById("clientCount").textContent = query
    ? `${visibleClients.length} of ${clients.length} profiles`
    : `${clients.length} profiles`;
  document.getElementById("clientGrid").innerHTML =
    visibleClients
      .map((client) => {
      const stats = getClientStats(client);
      const initials = client.clientName
        .split(" ")
        .map((name) => name[0])
        .join("")
        .slice(0, 2);
      const petsMarkup = client.pets
        .map(
          (pet) => `
            <article class="pet-editor" data-client-id="${client.id}" data-pet-id="${pet.id}">
              <label>
                Pet name
                <input data-client-id="${client.id}" data-pet-id="${pet.id}" data-pet-field="petName" value="${escapeHtml(
                  pet.petName,
                )}" />
              </label>
              <label>
                Breed
                <input data-client-id="${client.id}" data-pet-id="${pet.id}" data-pet-field="breed" value="${escapeHtml(
                  pet.breed,
                )}" />
              </label>
              <label>
                Size
                <select data-client-id="${client.id}" data-pet-id="${pet.id}" data-pet-field="size">
                  ${["Small", "Medium", "Large", "Extra large"]
                    .map(
                      (size) =>
                        `<option ${pet.size === size ? "selected" : ""}>${size}</option>`,
                    )
                    .join("")}
                </select>
              </label>
              <label class="pet-notes-field">
                Pet notes
                <textarea data-client-id="${client.id}" data-pet-id="${pet.id}" data-pet-field="notes" rows="3">${escapeHtml(
                  pet.notes,
                )}</textarea>
              </label>
              <button class="icon-button danger" type="button" data-remove-pet="${pet.id}" data-client-id="${client.id}" aria-label="Remove ${escapeHtml(
                pet.petName,
              )}" title="Remove pet">×</button>
              <button class="ghost-button compact-button pet-book-button" type="button" data-book-client="${client.id}" data-book-pet="${pet.id}">Book</button>
            </article>
          `,
        )
        .join("");

      return `
        <article class="client-card client-editor-card" data-client-id="${client.id}">
          <div class="client-card-header">
            <div class="appointment-main">
            <div class="client-avatar">${initials}</div>
            <div class="client-meta">
                <strong>${escapeHtml(client.clientName)}</strong>
                <span>${escapeHtml(client.phone || "No phone")} · ${client.smsOptIn ? "SMS opt-in" : "No SMS"} · ${
                  stats.visits
                } visits · ${formatCurrency(
                  stats.revenue,
                )}</span>
              </div>
            </div>
            <div class="client-card-actions">
              <button class="primary-button compact-button" type="button" data-book-client="${client.id}">Book</button>
              <button class="ghost-button compact-button" type="button" data-add-pet="${client.id}">Add pet</button>
              <button class="ghost-button compact-button danger-text" type="button" data-remove-client="${client.id}">Remove</button>
            </div>
          </div>

          <div class="client-editor-grid">
            <label>
              Client name
              <input data-client-id="${client.id}" data-client-field="clientName" value="${escapeHtml(
                client.clientName,
              )}" />
            </label>
            <label>
              Mobile
              <input data-client-id="${client.id}" data-client-field="phone" value="${escapeHtml(client.phone)}" />
            </label>
            <label>
              Email
              <input data-client-id="${client.id}" data-client-field="email" value="${escapeHtml(client.email)}" />
            </label>
            <label class="toggle-row setting-toggle client-sms-field">
              <input data-client-id="${client.id}" data-client-field="smsOptIn" type="checkbox" ${
                client.smsOptIn ? "checked" : ""
              } />
              <span>Text reminders opt-in</span>
            </label>
            <label class="client-notes-field">
              Client notes
              <textarea data-client-id="${client.id}" data-client-field="notes" rows="3">${escapeHtml(
                client.notes,
              )}</textarea>
            </label>
          </div>

          <div class="pet-list">
            <div class="pet-list-heading">
              <span class="eyebrow">Pets</span>
              <span>${client.pets.length} profile${client.pets.length === 1 ? "" : "s"}</span>
            </div>
            ${petsMarkup || `<p class="empty-state">No pets yet.</p>`}
          </div>
        </article>
      `;
      })
      .join("") || `<p class="empty-state">No matching clients or pets.</p>`;
};

const renderServices = () => {
  document.getElementById("serviceTable").innerHTML = services
    .map(
      (service) => `
        <article class="service-editor" data-service-id="${service.id}">
          <div class="service-editor-grid">
            <label class="service-name-field">
              Service name
              <input data-service-id="${service.id}" data-service-field="name" value="${escapeHtml(
                service.name,
              )}" />
            </label>
            <label>
              Duration
              <input data-service-id="${service.id}" data-service-field="duration" type="number" min="5" step="5" value="${getServiceDuration(
                service,
              )}" />
            </label>
            <label>
              Price
              <input data-service-id="${service.id}" data-service-field="price" type="number" min="0" step="1" value="${getServicePrice(
                service,
              )}" />
            </label>
            <label class="service-note-field">
              Description
              <input data-service-id="${service.id}" data-service-field="note" value="${escapeHtml(
                service.note,
              )}" />
            </label>
          </div>
          <button class="icon-button danger" type="button" data-remove-service="${service.id}" aria-label="Delete ${escapeHtml(
            getServiceName(service),
          )}" title="Delete service">×</button>
        </article>
      `,
    )
    .join("");
};

const renderPublicServices = () => {
  const activeServiceId = document.querySelector(".service-option.active")?.dataset.publicService;
  const selectedServiceId = services.some((service) => service.id === activeServiceId)
    ? activeServiceId
    : services[1]?.id || services[0].id;

  document.getElementById("publicServices").innerHTML = services
    .map(
      (service) => `
        <button class="service-option ${
          service.id === selectedServiceId ? "active" : ""
        }" type="button" data-public-service="${service.id}">
          <span>
            <strong>${escapeHtml(getServiceName(service))}</strong>
            <span>${getServiceDuration(service)} minutes</span>
          </span>
          <strong>${formatCurrency(getServicePrice(service))}</strong>
        </button>
      `,
    )
    .join("");
};

const renderPublicPreview = () => {
  document.getElementById("publicShopName").textContent = shopSettings.shopName;
  document.getElementById("publicHeading").textContent = shopSettings.bookingTitle;
  document.getElementById("publicDescription").textContent = shopSettings.bookingDescription;
  document.getElementById("publicFormLabel").textContent = shopSettings.bookingLabel;
  document.getElementById("publicRating").textContent = shopSettings.ratingText;
  document.getElementById("publicHeroImage").src = shopSettings.heroImage || defaultHeroImage;
  document.getElementById("publicPreviewLink").href = `book.html?shop=${encodeURIComponent(activeShopId)}`;
  document.getElementById("publicRequestButton").textContent = shopSettings.showAvailability
    ? "Request selected time"
    : "Request appointment";
};

const renderSettings = () => {
  document.querySelectorAll("[data-setting-field]").forEach((input) => {
    const field = input.dataset.settingField;
    if (input.type === "checkbox") {
      input.checked = Boolean(shopSettings[field]);
    } else if (field === "heroImage" && String(shopSettings[field]).startsWith("data:image/")) {
      input.value = "Uploaded image saved locally";
    } else {
      input.value = shopSettings[field] ?? "";
    }
  });
  document.querySelector('[data-setting-field="depositAmount"]').disabled = !shopSettings.depositEnabled;
};

const refresh = () => {
  const activeView = document.querySelector(".view.active")?.id;
  const searchQuery = activeView === "clients" ? document.getElementById("globalSearch").value.trim() : "";
  renderShopLabels();
  renderMetrics();
  renderTodayAppointments();
  renderCalendar(document.querySelector("[data-filter-day].active")?.dataset.filterDay || today);
  renderClients(searchQuery);
  renderHistory();
  renderServices();
  renderPublicServices();
  renderPublicPreview();
  renderSettings();
  renderMessageQueue();

  const next = appointments
    .filter((appointment) => appointment.date === today && appointment.status !== "Completed")
    .sort((a, b) => a.time.localeCompare(b.time))
    .at(-1);
  if (next) {
    document.getElementById("nextPickup").textContent = `${next.petName} at ${formatTime(next.time)}`;
  }
};

const addAppointment = (formData, status = "Pending") => {
  const service = serviceById(formData.get("serviceId") || document.querySelector(".service-option.active")?.dataset.publicService);
  const appointment = {
    id: Date.now(),
    date: formData.get("date") || today,
    time: formData.get("time") || "13:00",
    clientName: formData.get("clientName"),
    phone: formData.get("phone"),
    petName: formData.get("petName"),
    breed: formData.get("breed") || "New client",
    serviceId: service.id,
    petSize: formData.get("petSize") || "Medium",
    groomer: formData.get("groomer") || "Avery",
    status,
    notes: formData.get("notes") || "Online booking request",
    smsOptIn: formData.get("smsOptIn") === "on",
  };
  appointments = [appointment, ...appointments];
  saveAppointments();
  syncBookingToApi(appointment);
  upsertClientFromAppointment(appointment);
  refresh();
  return appointment;
};

const bindEvents = () => {
  document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const shop = shopProfiles.find((profile) => profile.email === email && profile.password === password);
    if (!shop) {
      showToast("Email or password does not match a shop workspace.");
      return;
    }
    await syncShopToApi(shop);
    setSessionShop(shop.id);
    window.location.reload();
  });

  document.getElementById("onboardingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email")).trim().toLowerCase();
    if (shopProfiles.some((shop) => shop.email === email)) {
      showToast("A shop with this email already exists.");
      return;
    }

    const shop = normalizeShopProfile(
      {
        id: slugifyShopId(formData.get("shopName")),
        shopName: formData.get("shopName"),
        ownerName: formData.get("ownerName"),
        email,
        password: formData.get("password"),
        phone: formData.get("phone"),
        timezone: formData.get("timezone"),
        onboardingComplete: true,
        smsOptInPolicy: formData.get("smsOptInPolicy") === "on",
      },
      shopProfiles.length,
    );
    shopProfiles = [shop, ...shopProfiles];
    saveShopProfiles();
    seedNewShopWorkspace(shop);
    await syncShopToApi(shop);
    setSessionShop(shop.id);
    window.location.reload();
  });

  document.getElementById("shopSwitcher").addEventListener("change", (event) => {
    setSessionShop(event.target.value);
    window.location.reload();
  });

  document.getElementById("signOutButton").addEventListener("click", () => {
    localStorage.removeItem(sessionStorageKey);
    window.location.reload();
  });

  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.querySelectorAll("[data-view-shortcut]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.viewShortcut));
  });

  document.getElementById("openBookingButton").addEventListener("click", () => {
    window.location.href = `book.html?shop=${encodeURIComponent(activeShopId)}`;
  });
  document.getElementById("quickAddButton").addEventListener("click", () => {
    setView("dashboard");
    document.getElementById("bookingLookup").focus();
  });

  document.getElementById("bookingLookup").addEventListener("input", (event) => {
    renderBookingLookupResults(event.target.value);
  });

  document.getElementById("bookingLookup").addEventListener("focus", (event) => {
    renderBookingLookupResults(event.target.value);
  });

  document.getElementById("bookingLookupResults").addEventListener("click", (event) => {
    const result = event.target.closest("[data-lookup-client]");
    if (!result) return;
    fillBookingFromClient(result.dataset.lookupClient, result.dataset.lookupPet);
    showToast("Client details filled into the booking form.");
  });

  document.getElementById("serviceSelect").addEventListener("change", updateDepositPreview);

  document.getElementById("bookingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const appointment = addAppointment(new FormData(event.currentTarget), "Confirmed");
    showToast(`${appointment.petName} is booked for ${formatTime(appointment.time)}.`);
  });

  document.getElementById("dayFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter-day]");
    if (!button) return;
    document.querySelectorAll("[data-filter-day]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderCalendar(button.dataset.filterDay);
  });

  [
    "historyStartDate",
    "historyEndDate",
    "historySearch",
    "historyTimeOfDay",
    "historyStatus",
  ].forEach((id) => {
    const input = document.getElementById(id);
    input.addEventListener("input", renderHistory);
    input.addEventListener("change", renderHistory);
  });

  document.querySelectorAll("[data-date-picker-trigger]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      openHistoryDatePicker(button.dataset.datePickerTrigger, button);
    });
  });

  document.getElementById("datePickerPrev").addEventListener("click", () => {
    historyDatePickerMonth = new Date(
      historyDatePickerMonth.getFullYear(),
      historyDatePickerMonth.getMonth() - 1,
      1,
    );
    renderHistoryDatePicker();
  });

  document.getElementById("datePickerNext").addEventListener("click", () => {
    historyDatePickerMonth = new Date(
      historyDatePickerMonth.getFullYear(),
      historyDatePickerMonth.getMonth() + 1,
      1,
    );
    renderHistoryDatePicker();
  });

  document.getElementById("datePickerGrid").addEventListener("click", (event) => {
    const dayButton = event.target.closest("[data-date-value]");
    if (!dayButton) return;
    setHistoryDateValue(dayButton.dataset.dateValue);
  });

  document.getElementById("datePickerToday").addEventListener("click", () => {
    setHistoryDateValue(today);
  });

  document.getElementById("datePickerClear").addEventListener("click", () => {
    setHistoryDateValue("");
  });

  document.addEventListener("click", (event) => {
    const picker = document.getElementById("historyDatePicker");
    if (
      picker.hidden ||
      event.target.closest("#historyDatePicker") ||
      event.target.closest("[data-date-picker-trigger]")
    ) {
      return;
    }
    closeHistoryDatePicker();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeHistoryDatePicker();
    }
  });

  document.getElementById("clearHistoryFilters").addEventListener("click", () => {
    document.getElementById("historyStartDate").value = "";
    document.getElementById("historyEndDate").value = "";
    document.getElementById("historySearch").value = "";
    document.getElementById("historyTimeOfDay").value = "all";
    document.getElementById("historyStatus").value = "all";
    if (document.querySelector(".view.active")?.id === "history") {
      document.getElementById("globalSearch").value = "";
    }
    renderHistoryDateDisplays();
    closeHistoryDatePicker();
    renderHistory();
  });

  document.getElementById("waitlist").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-waitlist]");
    if (!button) return;
    addWaitlistToSchedule(button.dataset.addWaitlist);
  });

  document.getElementById("messageQueue").addEventListener("click", (event) => {
    const button = event.target.closest("[data-send-reminder]");
    if (!button) return;
    const appointment = appointments.find((item) => item.id === Number(button.dataset.sendReminder));
    if (!appointment) return;
    const log = loadMessageLog();
    log.unshift({
      id: `message-${Date.now()}`,
      appointmentId: appointment.id,
      sentAt: new Date().toISOString(),
      phone: appointment.phone,
      preview: buildSmsPreview(appointment),
    });
    saveMessageLog(log.slice(0, 50));
    showToast(`Reminder test queued for ${appointment.petName}.`);
  });

  document.body.addEventListener("change", (event) => {
    const statusSelect = event.target.closest("[data-appointment-status]");
    if (!statusSelect) return;
    const appointment = appointments.find((item) => item.id === Number(statusSelect.dataset.appointmentStatus));
    if (!appointment) return;
    appointment.status = statusSelect.value;
    saveAppointments();
    refresh();
    showToast(`${appointment.petName} moved to ${appointment.status}.`);
  });

  document.getElementById("publicServices").addEventListener("click", (event) => {
    const option = event.target.closest("[data-public-service]");
    if (!option) return;
    document.querySelectorAll(".service-option").forEach((item) => item.classList.remove("active"));
    option.classList.add("active");
  });

  document.getElementById("globalSearch").addEventListener("input", (event) => {
    const query = event.target.value.trim().toLowerCase();
    const activeView = document.querySelector(".view.active")?.id;
    if (activeView === "clients") {
      renderClients(query);
      return;
    }

    if (activeView === "history") {
      document.getElementById("historySearch").value = query;
      renderHistory();
      return;
    }

    if (!query) {
      refresh();
      return;
    }
    const filtered = appointments.filter((appointment) => appointmentMatchesQuery(appointment, query));
    document.getElementById("todayAppointments").innerHTML =
      filtered.map(getAppointmentMarkup).join("") || `<p class="empty-state">No matching appointments.</p>`;
  });

  document.getElementById("addClientButton").addEventListener("click", () => {
    const client = {
      id: `client-${Date.now()}`,
      clientName: "New client",
      phone: "",
      email: "",
      notes: "",
      smsOptIn: false,
      pets: [
        {
          id: `pet-${Date.now()}`,
          petName: "New pet",
          breed: "",
          size: "Medium",
          notes: "",
        },
      ],
    };
    clients = [client, ...clients];
    saveClients();
    renderClients();
    document.querySelector(`[data-client-id="${client.id}"][data-client-field="clientName"]`)?.focus();
    showToast("Client profile added.");
  });

  document.getElementById("clientGrid").addEventListener("input", (event) => {
    const clientInput = event.target.closest("[data-client-field]");
    const petInput = event.target.closest("[data-pet-field]");

    if (clientInput) {
      const client = clients.find((item) => item.id === clientInput.dataset.clientId);
      if (!client) return;
      client[clientInput.dataset.clientField] =
        clientInput.type === "checkbox" ? clientInput.checked : clientInput.value;
      saveClients();
      renderMessageQueue();
      return;
    }

    if (petInput) {
      const client = clients.find((item) => item.id === petInput.dataset.clientId);
      const pet = client?.pets.find((item) => item.id === petInput.dataset.petId);
      if (!pet) return;
      pet[petInput.dataset.petField] = petInput.value;
      saveClients();
    }
  });

  document.getElementById("clientGrid").addEventListener("change", (event) => {
    const clientInput = event.target.closest("[data-client-field]");
    const petInput = event.target.closest("[data-pet-field]");

    if (clientInput) {
      const client = clients.find((item) => item.id === clientInput.dataset.clientId);
      if (!client) return;
      client[clientInput.dataset.clientField] =
        clientInput.type === "checkbox" ? clientInput.checked : clientInput.value;
      client.clientName = client.clientName.trim() || "New client";
      saveClients();
      renderMessageQueue();
      return;
    }

    if (petInput) {
      const client = clients.find((item) => item.id === petInput.dataset.clientId);
      const pet = client?.pets.find((item) => item.id === petInput.dataset.petId);
      if (!pet) return;
      pet[petInput.dataset.petField] = petInput.value;
      pet.petName = pet.petName.trim() || "New pet";
      pet.breed = pet.breed.trim();
      pet.notes = pet.notes.trim();
      saveClients();
    }
  });

  document.getElementById("clientGrid").addEventListener("click", (event) => {
    const bookButton = event.target.closest("[data-book-client]");
    const addPetButton = event.target.closest("[data-add-pet]");
    const removeClientButton = event.target.closest("[data-remove-client]");
    const removePetButton = event.target.closest("[data-remove-pet]");

    if (bookButton) {
      syncClientCardFromDom(bookButton.closest("[data-client-id]"));
      fillBookingFromClient(bookButton.dataset.bookClient, bookButton.dataset.bookPet);
      showToast("Client details filled into the booking form.");
      return;
    }

    if (removeClientButton) {
      clients = clients.filter((client) => client.id !== removeClientButton.dataset.removeClient);
      saveClients();
      renderClients();
      showToast("Client profile removed.");
      return;
    }

    if (addPetButton) {
      syncClientCardFromDom(addPetButton.closest("[data-client-id]"));
      const client = clients.find((item) => item.id === addPetButton.dataset.addPet);
      if (!client) return;
      const pet = {
        id: `${client.id}-pet-${Date.now()}`,
        petName: "New pet",
        breed: "",
        size: "Medium",
        notes: "",
      };
      client.pets.push(pet);
      saveClients();
      renderClients();
      document.querySelector(`[data-pet-id="${pet.id}"][data-pet-field="petName"]`)?.focus();
      showToast("Pet profile added.");
      return;
    }

    if (removePetButton) {
      syncClientCardFromDom(removePetButton.closest("[data-client-id]"));
      const client = clients.find((item) => item.id === removePetButton.dataset.clientId);
      if (!client) return;
      client.pets = client.pets.filter((pet) => pet.id !== removePetButton.dataset.removePet);
      saveClients();
      renderClients();
      showToast("Pet profile removed.");
    }
  });

  document.getElementById("addServiceButton").addEventListener("click", () => {
    const nextNumber = services.length + 1;
    const service = {
      id: `custom-${Date.now()}`,
      name: `New Service ${nextNumber}`,
      duration: 60,
      price: 74,
      note: "Describe this grooming service",
    };
    services.push(service);
    saveServices();
    renderSelects();
    refresh();
    document.querySelector(`[data-service-id="${service.id}"] [data-service-field="name"]`)?.focus();
    showToast("Service added.");
  });

  document.getElementById("serviceTable").addEventListener("input", (event) => {
    const input = event.target.closest("[data-service-field]");
    if (!input) return;

    const service = services.find((item) => item.id === input.dataset.serviceId);
    if (!service) return;

    if (input.dataset.serviceField === "duration" || input.dataset.serviceField === "price") {
      service[input.dataset.serviceField] = Number(input.value) || 0;
    } else {
      service[input.dataset.serviceField] = input.value;
    }

    saveServices();
    renderSelects();
    renderMetrics();
    renderTodayAppointments();
    renderCalendar(document.querySelector("[data-filter-day].active")?.dataset.filterDay || today);
    renderClients();
    renderHistory();
    renderPublicServices();
  });

  document.getElementById("serviceTable").addEventListener("change", (event) => {
    const input = event.target.closest("[data-service-field]");
    if (!input) return;

    const service = services.find((item) => item.id === input.dataset.serviceId);
    if (!service) return;

    service.name = getServiceName(service);
    service.duration = getServiceDuration(service);
    service.price = getServicePrice(service);
    service.note = service.note.trim() || "Service description";
    saveServices();
    refresh();
  });

  document.getElementById("serviceTable").addEventListener("click", (event) => {
    const button = event.target.closest("[data-remove-service]");
    if (!button) return;

    if (services.length === 1) {
      showToast("Keep at least one service available.");
      return;
    }

    const serviceId = button.dataset.removeService;
    const replacement = services.find((service) => service.id !== serviceId);
    services = services.filter((service) => service.id !== serviceId);
    appointments = appointments.map((appointment) =>
      appointment.serviceId === serviceId ? { ...appointment, serviceId: replacement.id } : appointment,
    );
    saveServices();
    saveAppointments();
    renderSelects();
    refresh();
    showToast(`Service removed. Existing bookings moved to ${getServiceName(replacement)}.`);
  });

  document.querySelectorAll("[data-setting-field]").forEach((input) => {
    const updateSetting = () => {
      const field = input.dataset.settingField;
      if (field === "heroImage" && input.value === "Uploaded image saved locally") {
        return;
      }
      if (input.type === "checkbox") {
        shopSettings[field] = input.checked;
      } else if (input.type === "number") {
        shopSettings[field] = Number(input.value) || 0;
      } else {
        shopSettings[field] = input.value;
      }

      saveSettings();
      updateDepositPreview();
      renderPublicPreview();
      document.querySelector('[data-setting-field="depositAmount"]').disabled = !shopSettings.depositEnabled;
    };

    input.addEventListener("input", updateSetting);
    input.addEventListener("change", updateSetting);
  });

  document.getElementById("bookingImageUpload").addEventListener("change", (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Please choose an image file.");
      return;
    }
    if (file.size > 2500000) {
      showToast("Use an image under 2.5 MB for this prototype.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      shopSettings.heroImage = reader.result;
      saveSettings();
      renderPublicPreview();
      renderSettings();
      showToast("Booking page image updated.");
    });
    reader.readAsDataURL(file);
  });

  document.getElementById("saveSettings").addEventListener("click", () => {
    saveSettings();
    showToast("Booking settings saved.");
  });
};

const init = () => {
  if (!localStorage.getItem(servicesStorageKey)) {
    saveServices();
  }
  if (!localStorage.getItem(appointmentsStorageKey)) {
    saveAppointments();
  }
  if (!localStorage.getItem(clientsStorageKey)) {
    saveClients();
  }
  if (!localStorage.getItem(waitlistStorageKey)) {
    saveWaitlist();
  }
  appointments.forEach(upsertClientFromAppointment);
  if (!localStorage.getItem(settingsStorageKey)) {
    saveSettings();
  }
  document.getElementById("todayLabel").textContent = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date(2026, 4, 13));
  applyAuthState();
  renderShopLabels();
  renderSelects();
  renderHistoryStatusOptions();
  renderHistoryDateDisplays();
  renderCalendarFilters();
  renderWaitlist();
  setDefaultDates();
  refresh();
  bindEvents();
  hydrateWorkspaceFromApi();
};

init();
