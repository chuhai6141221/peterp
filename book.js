const shopProfilesStorageKey = "coatlyShopProfiles";
const sessionStorageKey = "coatlySession";
const baseServicesStorageKey = "coatlyServices";
const baseAppointmentsStorageKey = "coatlyAppointments";
const baseSettingsStorageKey = "coatlyBookingSettings";
const defaultHeroImage =
  "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1800&q=80";

const allTimeSlots = ["09:00", "09:30", "10:00", "10:30", "11:30", "13:00", "13:30", "14:00", "15:30", "16:00"];

const defaultShopProfiles = [
  {
    id: "shop-greenline",
    shopName: "Greenline Grooming",
    ownerName: "Avery Chen",
    email: "owner@greenlinegrooming.com",
    password: "demo123",
    phone: "(415) 555-0198",
    timezone: "America/Los_Angeles",
  },
];

const loadShopProfiles = () => {
  try {
    const savedProfiles = JSON.parse(localStorage.getItem(shopProfilesStorageKey));
    if (Array.isArray(savedProfiles) && savedProfiles.length > 0) {
      return savedProfiles;
    }
  } catch {
    localStorage.removeItem(shopProfilesStorageKey);
  }
  return defaultShopProfiles;
};

const getBookingShopId = () => {
  const params = new URLSearchParams(window.location.search);
  const requestedShopId = params.get("shop");
  const profiles = loadShopProfiles();
  if (requestedShopId) {
    return requestedShopId;
  }
  try {
    const session = JSON.parse(localStorage.getItem(sessionStorageKey));
    if (session?.shopId && profiles.some((shop) => shop.id === session.shopId)) {
      return session.shopId;
    }
  } catch {
    localStorage.removeItem(sessionStorageKey);
  }
  return profiles[0]?.id || "shop-greenline";
};

const activeShopId = getBookingShopId();
const activeShopProfile = loadShopProfiles().find((shop) => shop.id === activeShopId) || defaultShopProfiles[0];
const isDemoShop = activeShopId === "shop-greenline";
const scopedStorageKey = (key) => `${key}:${activeShopId}`;
const servicesStorageKey = scopedStorageKey(baseServicesStorageKey);
const appointmentsStorageKey = scopedStorageKey(baseAppointmentsStorageKey);
const settingsStorageKey = scopedStorageKey(baseSettingsStorageKey);
const apiShopPath = `/api/shops/${encodeURIComponent(activeShopId)}`;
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
  smsOptOutText: "Reply STOP to opt out.",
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
];

let services = [];
let selectedServiceId = "";
let shopSettings = { ...defaultSettings };

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    Math.max(0, Number(value) || 0),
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

const getToday = () => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
};

const normalizeService = (service, index) => ({
  id: service.id || `service-${index}`,
  name: service.name || "Untitled service",
  duration: Number(service.duration) || 60,
  price: Number(service.price) || 0,
  note: service.note || "Service description",
});

const normalizeSettings = (settings) => ({
  ...defaultSettings,
  ...settings,
  depositEnabled: settings.depositEnabled !== false,
  depositAmount: Number(settings.depositAmount) || defaultSettings.depositAmount,
  showAvailability: settings.showAvailability !== false,
  smsEnabled: settings.smsEnabled !== false,
});

const loadServices = () => {
  try {
    const rawServices =
      localStorage.getItem(servicesStorageKey) || (isDemoShop ? localStorage.getItem(baseServicesStorageKey) : null);
    const savedServices = rawServices ? JSON.parse(rawServices) : null;
    if (Array.isArray(savedServices) && savedServices.length > 0) {
      return savedServices.map(normalizeService);
    }
  } catch {
    localStorage.removeItem(servicesStorageKey);
  }

  localStorage.setItem(servicesStorageKey, JSON.stringify(defaultServices));
  return defaultServices.map(normalizeService);
};

const loadAppointments = () => {
  try {
    const rawAppointments =
      localStorage.getItem(appointmentsStorageKey) ||
      (isDemoShop ? localStorage.getItem(baseAppointmentsStorageKey) : null);
    const savedAppointments = rawAppointments ? JSON.parse(rawAppointments) : null;
    if (Array.isArray(savedAppointments)) {
      return savedAppointments;
    }
  } catch {
    localStorage.removeItem(appointmentsStorageKey);
  }

  return isDemoShop ? defaultAppointments.map((appointment) => ({ ...appointment })) : [];
};

const loadSettings = () => {
  try {
    const rawSettings =
      localStorage.getItem(settingsStorageKey) || (isDemoShop ? localStorage.getItem(baseSettingsStorageKey) : null);
    const savedSettings = rawSettings ? JSON.parse(rawSettings) : null;
    if (savedSettings && typeof savedSettings === "object") {
      return normalizeSettings(savedSettings);
    }
  } catch {
    localStorage.removeItem(settingsStorageKey);
  }

  localStorage.setItem(settingsStorageKey, JSON.stringify(defaultSettings));
  return { ...defaultSettings };
};

const showToast = (message) => {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 3200);
};

const serviceById = (id) => services.find((service) => service.id === id) || services[0];

const escapeCssUrl = (value) => String(value || defaultHeroImage).replaceAll("\\", "\\\\").replaceAll('"', '\\"');

const renderPageSettings = () => {
  const heroImage = `url("${escapeCssUrl(shopSettings.heroImage)}")`;
  document.title = `Book ${shopSettings.shopName} | Coatly`;
  document.body.style.backgroundImage = `linear-gradient(180deg, rgba(255, 255, 255, 0.88), rgba(248, 250, 249, 0.94)), ${heroImage}`;
  document.querySelector(".customer-hero").style.backgroundImage =
    `linear-gradient(90deg, rgba(17, 17, 17, 0.84), rgba(17, 17, 17, 0.28)), ${heroImage}`;
  document.getElementById("customerShopName").textContent = shopSettings.shopName;
  document.getElementById("customerBookingLabel").textContent = shopSettings.bookingLabel;
  document.getElementById("bookingTitle").textContent = shopSettings.bookingTitle;
  document.getElementById("customerBookingDescription").textContent = shopSettings.bookingDescription;
  document.getElementById("customerRatingBadge").textContent = shopSettings.ratingText;
  document.getElementById("customerDepositBadge").textContent = shopSettings.depositEnabled
    ? `${formatCurrency(shopSettings.depositAmount)} deposit`
    : "No deposit today";
  document.getElementById("customerAvailabilityBadge").textContent = shopSettings.showAvailability
    ? "Open time slots"
    : "Request a time";
  document.getElementById("summaryTitle").textContent = shopSettings.confirmationNote;
  document.getElementById("reviewStep").textContent = `${shopSettings.shopName} reviews your request and pet details.`;
  document.getElementById("depositStep").textContent = shopSettings.depositEnabled
    ? `You receive a confirmation text and ${formatCurrency(shopSettings.depositAmount)} deposit link.`
    : "You receive a confirmation text. No deposit is collected online.";
  document.getElementById("reminderStep").textContent = shopSettings.smsEnabled
    ? `Reminder texts go out before the appointment. ${shopSettings.smsOptOutText}`
    : "The shop will contact you directly if reminders are disabled.";
  document.getElementById("timeFieldLabel").textContent = shopSettings.showAvailability
    ? "Available time"
    : "Time preference";
  document.getElementById("customerSubmitButton").textContent = shopSettings.showAvailability
    ? "Request selected time"
    : "Request appointment";
  const callButton = document.getElementById("customerCallButton");
  callButton.href = `tel:${shopSettings.phoneHref}`;
  callButton.textContent = `Call ${shopSettings.phoneDisplay}`;
};

const renderServices = () => {
  const selected = serviceById(selectedServiceId);
  document.getElementById("selectedServicePrice").textContent = formatCurrency(selected.price);
  document.getElementById("customerServices").innerHTML = services
    .map(
      (service) => `
        <button class="service-option ${
          service.id === selected.id ? "active" : ""
        }" type="button" data-service-id="${service.id}">
          <span>
            <strong>${escapeHtml(service.name)}</strong>
            <span>${service.duration} minutes · ${escapeHtml(service.note)}</span>
          </span>
          <strong>${formatCurrency(service.price)}</strong>
        </button>
      `,
    )
    .join("");
};

const renderTimes = () => {
  const selectedDate = document.querySelector('input[name="date"]').value || getToday();
  const bookedTimes = new Set(
    loadAppointments()
      .filter((appointment) => appointment.date === selectedDate && !["Cancelled", "No-show"].includes(appointment.status))
      .map((appointment) => appointment.time),
  );
  const availableSlots = allTimeSlots.filter((time) => !bookedTimes.has(time));
  const timeOptions = shopSettings.showAvailability
    ? availableSlots.map((time) => [time, formatTime(time)])
    : [
        ["TBD", "Let the shop suggest"],
        ["Morning", "Morning preferred"],
        ["Afternoon", "Afternoon preferred"],
        ["Any time", "Any time"],
      ];

  document.getElementById("customerTimeSelect").innerHTML = timeOptions
    .map(([value, label]) => `<option value="${value}">${label}</option>`)
    .join("");
  document.getElementById("customerTimeSelect").disabled = shopSettings.showAvailability && availableSlots.length === 0;
  if (shopSettings.showAvailability && availableSlots.length === 0) {
    document.getElementById("customerTimeSelect").innerHTML = `<option value="TBD">No open slots on this date</option>`;
  }
};

const hydrateFromApi = async () => {
  const payload = await apiRequest(`${apiShopPath}/bootstrap`);
  const data = payload?.data;
  if (!payload?.ok || !data) return;

  if (Array.isArray(data.services) && data.services.length > 0) {
    services = data.services;
    selectedServiceId = services.find((service) => service.isActive !== false)?.id || services[0].id;
    localStorage.setItem(servicesStorageKey, JSON.stringify(services));
  }
  if (Array.isArray(data.bookings)) {
    localStorage.setItem(appointmentsStorageKey, JSON.stringify(data.bookings));
  }
  if (data.settings) {
    shopSettings = {
      ...defaultSettings,
      ...data.settings,
    };
    localStorage.setItem(settingsStorageKey, JSON.stringify(shopSettings));
  }

  renderPageSettings();
  renderTimes();
  renderServices();
};

const saveBookingRequest = (formData) => {
  const selected = serviceById(selectedServiceId);
  const appointments = loadAppointments();
  const appointment = {
    id: Date.now(),
    date: formData.get("date"),
    time: formData.get("time") || "TBD",
    clientName: formData.get("clientName"),
    phone: formData.get("phone"),
    petName: formData.get("petName"),
    breed: formData.get("breed"),
    serviceId: selected.id,
    petSize: formData.get("petSize"),
    groomer: "Unassigned",
    status: "Pending",
    notes: formData.get("notes") || "Customer submitted from public booking page",
    smsOptIn: formData.get("smsOptIn") === "on",
    depositRequired: shopSettings.depositEnabled ? shopSettings.depositAmount : 0,
    depositStatus: shopSettings.depositEnabled ? "Required" : "Not collected",
  };

  localStorage.setItem(appointmentsStorageKey, JSON.stringify([appointment, ...appointments]));
  return appointment;
};

const saveBookingRequestToApi = async (appointment) => {
  await apiRequest(`${apiShopPath}/bookings`, {
    method: "POST",
    body: JSON.stringify(appointment),
  });
};

const bindEvents = () => {
  document.getElementById("customerServices").addEventListener("click", (event) => {
    const option = event.target.closest("[data-service-id]");
    if (!option) return;
    selectedServiceId = option.dataset.serviceId;
    renderServices();
  });

  document.querySelector('input[name="date"]').addEventListener("change", renderTimes);

  document.getElementById("customerBookingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const appointment = saveBookingRequest(new FormData(event.currentTarget));
    saveBookingRequestToApi(appointment);
    event.currentTarget.reset();
    document.querySelector('input[name="date"]').value = getToday();
    renderTimes();
    showToast(`${appointment.petName}'s request was sent. ${shopSettings.shopName} will confirm by text.`);
  });
};

const init = () => {
  services = loadServices();
  shopSettings = loadSettings();
  selectedServiceId = services[1]?.id || services[0].id;
  document.querySelector('input[name="date"]').value = getToday();
  renderPageSettings();
  renderTimes();
  renderServices();
  bindEvents();
  hydrateFromApi();
};

init();
