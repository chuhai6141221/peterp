const adminShopsKey = "coatlyAdminShops";
const adminTicketsKey = "coatlyAdminTickets";
const adminSettingsKey = "coatlyAdminSettings";

const defaultAdminSettings = {
  starterPrice: 79,
  growthPrice: 199,
  trialDays: "14",
  flagFailedPayments: true,
  flagLowUsage: true,
  notifyTrialEnding: true,
};

const defaultShops = [
  {
    id: "shop-greenline",
    name: "Greenline Grooming",
    owner: "Avery Chen",
    email: "avery@greenlinegrooming.com",
    phone: "(415) 555-0198",
    city: "San Francisco, CA",
    plan: "Growth",
    status: "Active",
    mrr: 199,
    bookings: 148,
    noShows: 4,
    rating: 4.9,
    nextInvoice: "2026-06-01",
    payment: "Paid",
    notes: "Strong adopter. Wants multi-location beta.",
  },
  {
    id: "shop-harbor",
    name: "Harbor Paw Spa",
    owner: "Mia Lawson",
    email: "mia@harborpawspa.com",
    phone: "(206) 555-0162",
    city: "Seattle, WA",
    plan: "Starter",
    status: "Trial",
    mrr: 79,
    bookings: 42,
    noShows: 1,
    rating: 4.7,
    nextInvoice: "2026-05-27",
    payment: "Trial",
    notes: "Needs help importing client list.",
  },
  {
    id: "shop-desert",
    name: "Desert Tails Grooming",
    owner: "Noah Patel",
    email: "noah@deserttails.com",
    phone: "(602) 555-0145",
    city: "Phoenix, AZ",
    plan: "Growth",
    status: "Active",
    mrr: 199,
    bookings: 96,
    noShows: 8,
    rating: 4.6,
    nextInvoice: "2026-05-19",
    payment: "Failed",
    notes: "Payment failed. Follow up before suspension.",
  },
  {
    id: "shop-maple",
    name: "Maple & Mud",
    owner: "Olivia Brooks",
    email: "olivia@mapleandmud.com",
    phone: "(312) 555-0127",
    city: "Chicago, IL",
    plan: "Starter",
    status: "Paused",
    mrr: 0,
    bookings: 12,
    noShows: 0,
    rating: 4.8,
    nextInvoice: "Paused",
    payment: "Paused",
    notes: "Seasonal pause. Revisit in June.",
  },
];

const defaultTickets = [
  {
    id: "ticket-1",
    shopId: "shop-harbor",
    title: "Import client CSV",
    priority: "High",
    status: "Open",
    owner: "Mia Lawson",
  },
  {
    id: "ticket-2",
    shopId: "shop-desert",
    title: "Payment failed",
    priority: "Urgent",
    status: "Open",
    owner: "Noah Patel",
  },
  {
    id: "ticket-3",
    shopId: "shop-greenline",
    title: "Enable multi-location beta",
    priority: "Normal",
    status: "Planned",
    owner: "Avery Chen",
  },
];

let shops = [];
let tickets = [];
let adminSettings = {};
let selectedShopId = "";
let activeShopFilter = "All";

const currency = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    Number(value) || 0,
  );

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

const fuzzyMatch = (target, query) => {
  const cleanTarget = normalize(target);
  const cleanQuery = normalize(query);
  if (!cleanQuery) return true;
  if (cleanTarget.includes(cleanQuery)) return true;
  let index = 0;
  for (const character of cleanTarget) {
    if (character === cleanQuery[index]) index += 1;
    if (index === cleanQuery.length) return true;
  }
  return false;
};

const loadArray = (key, fallback) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) return saved;
  } catch {
    localStorage.removeItem(key);
  }
  return fallback.map((item) => ({ ...item }));
};

const loadSettings = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(adminSettingsKey));
    if (saved && typeof saved === "object") {
      return { ...defaultAdminSettings, ...saved };
    }
  } catch {
    localStorage.removeItem(adminSettingsKey);
  }
  return { ...defaultAdminSettings };
};

const saveShops = () => localStorage.setItem(adminShopsKey, JSON.stringify(shops));
const saveTickets = () => localStorage.setItem(adminTicketsKey, JSON.stringify(tickets));
const saveSettings = () => localStorage.setItem(adminSettingsKey, JSON.stringify(adminSettings));

const showToast = (message) => {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
};

const shopMatches = (shop, query) =>
  [shop.name, shop.owner, shop.email, shop.phone, shop.city, shop.plan, shop.status, shop.payment, shop.notes].some(
    (field) => fuzzyMatch(field, query),
  );

const getVisibleShops = () => {
  const query = document.getElementById("adminSearch").value.trim();
  return shops.filter(
    (shop) => (activeShopFilter === "All" || shop.status === activeShopFilter) && shopMatches(shop, query),
  );
};

const renderMetrics = () => {
  const active = shops.filter((shop) => shop.status === "Active").length;
  const trials = shops.filter((shop) => shop.status === "Trial").length;
  const mrr = shops.reduce((sum, shop) => sum + Number(shop.mrr || 0), 0);
  const bookings = shops.reduce((sum, shop) => sum + Number(shop.bookings || 0), 0);
  const metrics = [
    ["Shops", shops.length, `${active} active · ${trials} trial`],
    ["MRR", currency(mrr), "projected monthly revenue"],
    ["Bookings", bookings, "this month"],
    ["Risk", shops.filter((shop) => shop.payment === "Failed" || shop.status === "Paused").length, "needs action"],
  ];

  document.getElementById("adminMetricGrid").innerHTML = metrics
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

const renderQueue = () => {
  const queue = [
    ...shops
      .filter((shop) => shop.payment === "Failed")
      .map((shop) => ({
        title: `${shop.name} payment failed`,
        detail: `${shop.owner} · ${shop.city}`,
        tone: "urgent",
      })),
    ...shops
      .filter((shop) => shop.status === "Trial")
      .map((shop) => ({
        title: `${shop.name} is in trial`,
        detail: `${shop.bookings} bookings so far`,
        tone: "trial",
      })),
    ...tickets
      .filter((ticket) => ticket.status !== "Closed")
      .map((ticket) => ({
        title: ticket.title,
        detail: `${ticket.owner} · ${ticket.priority}`,
        tone: ticket.priority.toLowerCase(),
      })),
  ].slice(0, 6);

  document.getElementById("queueCount").textContent = `${queue.length} items`;
  document.getElementById("adminQueue").innerHTML =
    queue
      .map(
        (item) => `
          <article class="admin-list-row">
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <span>${escapeHtml(item.detail)}</span>
            </div>
            <span class="status ${item.tone === "urgent" ? "ready" : "pending"}">${escapeHtml(item.tone)}</span>
          </article>
        `,
      )
      .join("") || `<p class="empty-state">No action items.</p>`;
};

const renderTopShops = () => {
  const top = [...shops].sort((a, b) => b.bookings - a.bookings).slice(0, 5);
  document.getElementById("topShops").innerHTML = top
    .map(
      (shop) => `
        <article class="admin-list-row">
          <div>
            <strong>${escapeHtml(shop.name)}</strong>
            <span>${escapeHtml(shop.city)} · ${shop.bookings} bookings · ${currency(shop.mrr)} MRR</span>
          </div>
          <button class="text-button" type="button" data-open-shop="${shop.id}">Open</button>
        </article>
      `,
    )
    .join("");
};

const renderShopTable = (includeDetail = true) => {
  const visible = getVisibleShops();
  document.getElementById("shopTable").innerHTML =
    visible
      .map(
        (shop) => `
          <button class="admin-table-row ${shop.id === selectedShopId ? "active" : ""}" type="button" data-select-shop="${
            shop.id
          }">
            <span>
              <strong>${escapeHtml(shop.name)}</strong>
              <span>${escapeHtml(shop.owner)} · ${escapeHtml(shop.city)}</span>
            </span>
            <span>${escapeHtml(shop.plan)}</span>
            <span class="status ${shop.status.toLowerCase()}">${escapeHtml(shop.status)}</span>
            <span>${currency(shop.mrr)}</span>
            <span>${shop.bookings} bookings</span>
          </button>
        `,
      )
      .join("") || `<p class="empty-state">No shops match this search.</p>`;

  if (!visible.some((shop) => shop.id === selectedShopId)) {
    selectedShopId = visible[0]?.id || shops[0]?.id || "";
  }
  if (includeDetail) renderShopDetail();
};

const renderShopDetail = () => {
  const shop = shops.find((item) => item.id === selectedShopId);
  if (!shop) {
    document.getElementById("shopDetail").innerHTML = `<p class="empty-state">Select a shop.</p>`;
    return;
  }

  document.getElementById("shopDetail").innerHTML = `
    <div class="section-heading compact">
      <div>
        <p class="eyebrow">Shop Detail</p>
        <h3>${escapeHtml(shop.name)}</h3>
      </div>
      <a class="ghost-button" href="index.html">Open shop</a>
    </div>
    <div class="settings-form">
      <label>
        Shop name
        <input data-shop-field="name" value="${escapeHtml(shop.name)}" />
      </label>
      <div class="form-row">
        <label>
          Owner
          <input data-shop-field="owner" value="${escapeHtml(shop.owner)}" />
        </label>
        <label>
          City
          <input data-shop-field="city" value="${escapeHtml(shop.city)}" />
        </label>
      </div>
      <div class="form-row">
        <label>
          Email
          <input data-shop-field="email" value="${escapeHtml(shop.email)}" />
        </label>
        <label>
          Phone
          <input data-shop-field="phone" value="${escapeHtml(shop.phone)}" />
        </label>
      </div>
      <div class="form-row">
        <label>
          Plan
          <select data-shop-field="plan">
            ${["Starter", "Growth", "Enterprise"]
              .map((plan) => `<option ${shop.plan === plan ? "selected" : ""}>${plan}</option>`)
              .join("")}
          </select>
        </label>
        <label>
          Status
          <select data-shop-field="status">
            ${["Active", "Trial", "Paused"]
              .map((status) => `<option ${shop.status === status ? "selected" : ""}>${status}</option>`)
              .join("")}
          </select>
        </label>
      </div>
      <div class="form-row">
        <label>
          MRR
          <input data-shop-field="mrr" type="number" min="0" value="${Number(shop.mrr) || 0}" />
        </label>
        <label>
          Payment
          <select data-shop-field="payment">
            ${["Paid", "Trial", "Failed", "Paused"]
              .map((payment) => `<option ${shop.payment === payment ? "selected" : ""}>${payment}</option>`)
              .join("")}
          </select>
        </label>
      </div>
      <label>
        Admin notes
        <textarea data-shop-field="notes" rows="4">${escapeHtml(shop.notes)}</textarea>
      </label>
      <button class="ghost-button danger-text" type="button" id="removeShopButton">Remove shop</button>
    </div>
  `;
};

const renderBilling = () => {
  const mrr = shops.reduce((sum, shop) => sum + Number(shop.mrr || 0), 0);
  document.getElementById("billingTotal").textContent = `${currency(mrr)} MRR`;
  document.getElementById("billingTable").innerHTML = shops
    .map(
      (shop) => `
        <div class="admin-table-row static-row">
          <span>
            <strong>${escapeHtml(shop.name)}</strong>
            <span>${escapeHtml(shop.email)}</span>
          </span>
          <span>${escapeHtml(shop.plan)}</span>
          <span>${escapeHtml(shop.nextInvoice)}</span>
          <span class="status ${shop.payment.toLowerCase()}">${escapeHtml(shop.payment)}</span>
          <span>${currency(shop.mrr)}</span>
        </div>
      `,
    )
    .join("");
};

const renderSupport = () => {
  document.getElementById("supportGrid").innerHTML = tickets
    .map((ticket) => {
      const shop = shops.find((item) => item.id === ticket.shopId);
      return `
        <article class="support-card surface" data-ticket-id="${ticket.id}">
          <div class="section-heading compact">
            <div>
              <p class="eyebrow">${escapeHtml(ticket.priority)}</p>
              <h3>${escapeHtml(ticket.title)}</h3>
            </div>
            <select class="status-select ${ticket.status.toLowerCase()}" data-ticket-status="${ticket.id}">
              ${["Open", "Planned", "Closed"]
                .map((status) => `<option ${ticket.status === status ? "selected" : ""}>${status}</option>`)
                .join("")}
            </select>
          </div>
          <p>${escapeHtml(shop?.name || "Unknown shop")} · ${escapeHtml(ticket.owner)}</p>
        </article>
      `;
    })
    .join("");
};

const renderSettings = () => {
  document.querySelectorAll("[data-admin-setting]").forEach((input) => {
    const field = input.dataset.adminSetting;
    if (input.type === "checkbox") {
      input.checked = Boolean(adminSettings[field]);
    } else {
      input.value = adminSettings[field];
    }
  });
};

const refresh = () => {
  renderMetrics();
  renderQueue();
  renderTopShops();
  renderShopTable();
  renderBilling();
  renderSupport();
  renderSettings();
};

const refreshShopSummary = () => {
  renderMetrics();
  renderQueue();
  renderTopShops();
  renderShopTable(false);
  renderBilling();
};

const setAdminView = (view) => {
  document.querySelectorAll(".admin-view").forEach((section) => section.classList.remove("active"));
  document.querySelectorAll("[data-admin-view]").forEach((button) => button.classList.remove("active"));
  document.getElementById(`admin-${view}`).classList.add("active");
  document.querySelector(`[data-admin-view="${view}"]`)?.classList.add("active");
  document.getElementById("adminViewTitle").textContent =
    document.querySelector(`[data-admin-view="${view}"]`)?.textContent.trim().replace(/^\d+/, "").trim() ||
    "Overview";
  window.scrollTo({ top: 0, behavior: "smooth" });
};

const updateSelectedShop = (field, value) => {
  const shop = shops.find((item) => item.id === selectedShopId);
  if (!shop) return;
  shop[field] = field === "mrr" ? Number(value) || 0 : value;
  saveShops();
  refreshShopSummary();
};

const bindEvents = () => {
  document.querySelectorAll("[data-admin-view]").forEach((button) => {
    button.addEventListener("click", () => setAdminView(button.dataset.adminView));
  });

  document.querySelectorAll("[data-admin-shortcut]").forEach((button) => {
    button.addEventListener("click", () => setAdminView(button.dataset.adminShortcut));
  });

  document.getElementById("adminSearch").addEventListener("input", () => {
    renderShopTable();
  });

  document.getElementById("shopStatusFilters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-shop-filter]");
    if (!button) return;
    activeShopFilter = button.dataset.shopFilter;
    document.querySelectorAll("[data-shop-filter]").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    renderShopTable();
  });

  document.body.addEventListener("click", (event) => {
    const selected = event.target.closest("[data-select-shop], [data-open-shop]");
    if (selected) {
      selectedShopId = selected.dataset.selectShop || selected.dataset.openShop;
      setAdminView("shops");
      refresh();
      return;
    }

    if (event.target.closest("#removeShopButton")) {
      shops = shops.filter((shop) => shop.id !== selectedShopId);
      selectedShopId = shops[0]?.id || "";
      saveShops();
      refresh();
      showToast("Shop removed.");
    }
  });

  document.getElementById("shopDetail").addEventListener("input", (event) => {
    const input = event.target.closest("[data-shop-field]");
    if (!input) return;
    updateSelectedShop(input.dataset.shopField, input.value);
  });

  document.getElementById("shopDetail").addEventListener("change", (event) => {
    const input = event.target.closest("[data-shop-field]");
    if (!input) return;
    updateSelectedShop(input.dataset.shopField, input.value);
  });

  document.getElementById("addShopButton").addEventListener("click", () => {
    const shop = {
      id: `shop-${Date.now()}`,
      name: "New Grooming Shop",
      owner: "New owner",
      email: "owner@example.com",
      phone: "",
      city: "New city",
      plan: "Starter",
      status: "Trial",
      mrr: Number(adminSettings.starterPrice) || 79,
      bookings: 0,
      noShows: 0,
      rating: 0,
      nextInvoice: "Trial",
      payment: "Trial",
      notes: "",
    };
    shops = [shop, ...shops];
    selectedShopId = shop.id;
    saveShops();
    setAdminView("shops");
    refresh();
    showToast("Shop added.");
  });

  document.getElementById("addTicketButton").addEventListener("click", () => {
    const shop = shops.find((item) => item.id === selectedShopId) || shops[0];
    tickets = [
      {
        id: `ticket-${Date.now()}`,
        shopId: shop?.id || "",
        title: "New support request",
        priority: "Normal",
        status: "Open",
        owner: shop?.owner || "Unassigned",
      },
      ...tickets,
    ];
    saveTickets();
    renderSupport();
    showToast("Ticket added.");
  });

  document.getElementById("supportGrid").addEventListener("change", (event) => {
    const select = event.target.closest("[data-ticket-status]");
    if (!select) return;
    const ticket = tickets.find((item) => item.id === select.dataset.ticketStatus);
    ticket.status = select.value;
    saveTickets();
    renderSupport();
  });

  document.querySelectorAll("[data-admin-setting]").forEach((input) => {
    const update = () => {
      const field = input.dataset.adminSetting;
      adminSettings[field] = input.type === "checkbox" ? input.checked : input.value;
      saveSettings();
    };
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  });

  document.getElementById("saveAdminSettings").addEventListener("click", () => {
    saveSettings();
    showToast("Admin settings saved.");
  });
};

const init = () => {
  shops = loadArray(adminShopsKey, defaultShops);
  tickets = loadArray(adminTicketsKey, defaultTickets);
  adminSettings = loadSettings();
  selectedShopId = shops[0]?.id || "";
  saveShops();
  saveTickets();
  saveSettings();
  refresh();
  bindEvents();
};

init();
