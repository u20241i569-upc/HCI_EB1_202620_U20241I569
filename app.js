/* =========================================================
   RUTA FÁCIL — LÓGICA DE APLICACIÓN
   Segmento 1: Selección de Ruta (Detalle de ida, vuelta y costos)
   Segmento 2: Mapa Interactivo (Simplicidad, Size y Compartir)
   Segmento 3: Filtrar Viajes (Categorías, Aleatorio, Amigos y 5 Estrellas)
   ========================================================= */

// 1. DATOS BASE DE CIUDADES (Coordenadas para el mapa SVG)
const CITIES = [
  { id: "lima", name: "Lima", x: 255, y: 270 },
  { id: "trujillo", name: "Trujillo", x: 190, y: 120 },
  { id: "huaraz", name: "Huaraz", x: 325, y: 155 },
  { id: "tarapoto", name: "Tarapoto", x: 485, y: 95 },
  { id: "paracas", name: "Paracas", x: 310, y: 365 },
  { id: "huacachina", name: "Ica / Huacachina", x: 375, y: 390 },
  { id: "cusco", name: "Cusco", x: 645, y: 335 },
  { id: "arequipa", name: "Arequipa", x: 605, y: 455 }
];

// Red visual de carreteras para el mapa
const MAP_ROADS = [
  ["trujillo", "huaraz"],
  ["trujillo", "tarapoto"],
  ["huaraz", "lima"],
  ["huaraz", "tarapoto"],
  ["lima", "paracas"],
  ["paracas", "huacachina"],
  ["huacachina", "arequipa"],
  ["huacachina", "cusco"],
  ["lima", "cusco"],
  ["cusco", "arequipa"],
  ["tarapoto", "cusco"]
];

// Multiplicadores por tipo de transporte
const TRANSPORT_CONFIG = {
  bus: { label: "Bus Interprovincial", speedKmh: 65, ratePerKm: 0.24, fee: 12 },
  auto: { label: "Auto Privado", speedKmh: 82, ratePerKm: 0.38, fee: 28 },
  tren: { label: "Servicio Turístico Especial", speedKmh: 72, ratePerKm: 0.48, fee: 20 },
  avion: { label: "Vuelo Regional", speedKmh: 520, ratePerKm: 0.65, fee: 45 }
};

// Catálogo de viajes para Pantalla 3 (Filtrar Viajes)
const TRIPS_CATALOG = [
  {
    id: 1,
    origin: "lima",
    destination: "paracas",
    title: "Escapada a la Reserva de Paracas",
    description: "Paseo en bote a las Islas Ballestas, playas tranquilas y gastronomía marina.",
    categories: ["recreacional", "familiar", "relajacion"],
    estimatedCost: 145,
    recommendedBy: "Camila Torres",
    friendNote: "Súper fácil de recorrer en un fin de semana y muy cómodo para descansar."
  },
  {
    id: 2,
    origin: "lima",
    destination: "cusco",
    title: "Circuito Cultural en Cusco y Valle Sagrado",
    description: "Historia viva, caminatas guiadas y paisajes andinos inolvidables.",
    categories: ["recreacional", "aventura", "compartir"],
    estimatedCost: 420,
    recommendedBy: "Mateo Paredes",
    friendNote: "Ideal para ir con amigos, la comida y los miradores son espectaculares."
  },
  {
    id: 3,
    origin: "lima",
    destination: "arequipa",
    title: "Ruta Ejecutiva y Gastronómica en Arequipa",
    description: "Conectividad céntrica ideal para reuniones laborales y visitas a picanterías.",
    categories: ["trabajo", "compartir"],
    estimatedCost: 310,
    recommendedBy: "Lucía Mendoza",
    friendNote: "Fui por trabajo y aproveché las tardes para conocer el centro histórico."
  },
  {
    id: 4,
    origin: "lima",
    destination: "huaraz",
    title: "Expedición a Lagunas de Huaraz",
    description: "Aire puro de montaña, lagunas turquesas y rutas de naturaleza.",
    categories: ["aventura", "recreacional"],
    estimatedCost: 215,
    recommendedBy: "Mateo Paredes",
    friendNote: "Si te gustan los paisajes de montaña, esta ruta no falla."
  },
  {
    id: 5,
    origin: "lima",
    destination: "trujillo",
    title: "Viaje de Negocios y Costa en Trujillo",
    description: "Centro empresarial, Huanchaco y sitios arqueológicos a pocos minutos.",
    categories: ["trabajo", "familiar"],
    estimatedCost: 240,
    recommendedBy: "Camila Torres",
    friendNote: "Muy buen transporte y clima agradable todo el año."
  },
  {
    id: 6,
    origin: "lima",
    destination: "tarapoto",
    title: "Descanso en la Selva de Tarapoto",
    description: "Cataratas, lagunas cálidas y alojamientos rodeados de vegetación.",
    categories: ["relajacion", "compartir", "familiar"],
    estimatedCost: 390,
    recommendedBy: "Lucía Mendoza",
    friendNote: "Perfecto para desconectar del ruido y compartir en grupo."
  },
  {
    id: 7,
    origin: "lima",
    destination: "huacachina",
    title: "Tarde de Dunas y Oasis en Huacachina",
    description: "Paseo en tubulares, sandboard y atardecer junto a la laguna.",
    categories: ["aventura", "compartir", "recreacional"],
    estimatedCost: 165,
    recommendedBy: "Camila Torres",
    friendNote: "Cerca de Lima, divertido y perfecto para viajar entre amigos."
  }
];

// Listado de viajes anteriores con clasificación de 5 estrellas
const DEFAULT_PREVIOUS_TRIPS = [
  {
    id: "prev-1",
    route: "Lima → Paracas",
    date: "14 de Octubre, 2026",
    motive: "Familiar",
    rating: 5
  },
  {
    id: "prev-2",
    route: "Lima → Arequipa",
    date: "28 de Agosto, 2026",
    motive: "Por trabajo",
    rating: 4
  },
  {
    id: "prev-3",
    route: "Lima → Cusco",
    date: "19 de Junio, 2026",
    motive: "Recreacional",
    rating: 5
  },
  {
    id: "prev-4",
    route: "Lima → Trujillo",
    date: "05 de Abril, 2026",
    motive: "Para compartir",
    rating: 4
  }
];

// =========================================================
// ESTADO GLOBAL
// =========================================================

const state = {
  activeScreen: "seleccion",
  origin: "lima",
  destination: "paracas",
  transport: "bus",
  roundTrip: true,
  mapZoom: 1, // 1 = 100%
  mapExpanded: false,
  selectedCategory: "todos",
  searchText: "",
  previousTrips: loadPreviousTrips()
};

function loadPreviousTrips() {
  try {
    const saved = localStorage.getItem("rutaFacil_previousTrips");
    return saved ? JSON.parse(saved) : DEFAULT_PREVIOUS_TRIPS;
  } catch {
    return DEFAULT_PREVIOUS_TRIPS;
  }
}

function savePreviousTrips() {
  try {
    localStorage.setItem("rutaFacil_previousTrips", JSON.stringify(state.previousTrips));
  } catch {
    // Si el navegador restringe localStorage, continúa normalmente en memoria
  }
}

// =========================================================
// UTILIDADES DE CÁLCULO DE RUTA
// =========================================================

function getCityById(id) {
  return CITIES.find((c) => c.id === id) || CITIES[0];
}

function calculateRouteMetrics(originId, destId, transportKey) {
  const origin = getCityById(originId);
  const dest = getCityById(destId);
  const transport = TRANSPORT_CONFIG[transportKey] || TRANSPORT_CONFIG.bus;

  // Distancia proporcional en kilómetros basada en el mapa
  const dx = dest.x - origin.x;
  const dy = dest.y - origin.y;
  const pixelDist = Math.hypot(dx, dy);
  const distanceKm = originId === destId ? 0 : Math.max(85, Math.round(pixelDist * 2.35));

  const hours = distanceKm === 0 ? 0 : distanceKm / transport.speedKmh;
  const wholeHours = Math.floor(hours);
  const mins = Math.round((hours - wholeHours) * 60);
  const durationLabel =
    distanceKm === 0 ? "Mismo punto" : `${wholeHours} h ${mins.toString().padStart(2, "0")} min`;

  const oneWayCost = distanceKm === 0 ? 0 : Math.round(distanceKm * transport.ratePerKm + transport.fee);

  return {
    origin,
    dest,
    distanceKm,
    durationLabel,
    oneWayCost,
    hours
  };
}

function formatArrival(startHour, durationHours) {
  const totalMinutes = Math.round((startHour + durationHours) * 60);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")} ${period}`;
}

function formatMoney(amount) {
  return `S/ ${amount.toFixed(2)}`;
}

// =========================================================
// NAVEGACIÓN ENTRE PANTALLAS
// =========================================================

function switchScreen(screenName) {
  state.activeScreen = screenName;

  document.querySelectorAll(".screen").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `screen-${screenName}`);
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    const isActive = btn.dataset.screen === screenName;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });

  if (screenName === "mapa") {
    syncMapControls();
    renderInteractiveMap();
  }
}

// =========================================================
// PANTALLA 1: SELECCIÓN DE RUTA
// =========================================================

function populateCitySelects() {
  const selects = [
    document.getElementById("route-origin"),
    document.getElementById("route-destination"),
    document.getElementById("map-from"),
    document.getElementById("map-to")
  ];

  selects.forEach((select) => {
    select.innerHTML = "";
    CITIES.forEach((city) => {
      const option = document.createElement("option");
      option.value = city.id;
      option.textContent = city.name;
      select.appendChild(option);
    });
  });

  document.getElementById("route-origin").value = state.origin;
  document.getElementById("route-destination").value = state.destination;
  document.getElementById("map-from").value = state.origin;
  document.getElementById("map-to").value = state.destination;
}

function updateRouteSummary() {
  const metrics = calculateRouteMetrics(state.origin, state.destination, state.transport);
  const transportName = TRANSPORT_CONFIG[state.transport].label;

  // IDA
  document.getElementById("ida-route").textContent = `${metrics.origin.name} → ${metrics.dest.name}`;
  document.getElementById("ida-duration").textContent = `Duración: ${metrics.durationLabel}`;
  document.getElementById("ida-schedule").textContent =
    metrics.distanceKm === 0
      ? "Selecciona un destino diferente al punto de salida."
      : `Salida: 07:30 AM · Llegada estimada: ${formatArrival(7.5, metrics.hours)}`;
  document.getElementById("ida-extra").textContent = `Distancia: ${metrics.distanceKm} km · ${transportName}`;
  document.getElementById("ida-cost").textContent = formatMoney(metrics.oneWayCost);

  // VUELTA
  const vueltaCard = document.getElementById("vuelta-card");
  const returnCost = state.roundTrip ? metrics.oneWayCost : 0;

  vueltaCard.classList.toggle("disabled-leg", !state.roundTrip);
  document.getElementById("vuelta-route").textContent = `${metrics.dest.name} → ${metrics.origin.name}`;
  document.getElementById("vuelta-duration").textContent = state.roundTrip
    ? `Duración: ${metrics.durationLabel}`
    : "No incluida";
  document.getElementById("vuelta-schedule").textContent = !state.roundTrip
    ? "Activa 'Incluir viaje de vuelta' para ver horarios de retorno."
    : metrics.distanceKm === 0
      ? "Selecciona un destino diferente al punto de salida."
      : `Salida: 04:30 PM · Llegada estimada: ${formatArrival(16.5, metrics.hours)}`;
  document.getElementById("vuelta-extra").textContent = state.roundTrip
    ? `Distancia: ${metrics.distanceKm} km · ${transportName}`
    : "Solo viaje de ida seleccionado";
  document.getElementById("vuelta-cost").textContent = formatMoney(returnCost);

  // COSTO GENERADO Y TOTAL GENERADO
  const generatedCost = metrics.oneWayCost + returnCost;
  const serviceFee = generatedCost * 0.05;
  const totalGenerated = generatedCost + serviceFee;

  document.getElementById("cost-breakdown").textContent = state.roundTrip
    ? "Incluye trayecto de ida + trayecto de vuelta y tasas"
    : "Incluye solo trayecto de ida y tasas";
  document.getElementById("generated-cost").textContent = formatMoney(generatedCost);
  document.getElementById("service-fee").textContent = formatMoney(serviceFee);
  document.getElementById("total-cost").textContent = formatMoney(totalGenerated);
}

// =========================================================
// PANTALLA 2: MAPA INTERACTIVO Y CONTROLES SIZE
// =========================================================

function syncMapControls() {
  document.getElementById("map-from").value = state.origin;
  document.getElementById("map-to").value = state.destination;
}

function renderInteractiveMap() {
  const roadsLayer = document.getElementById("map-roads-layer");
  const activeRouteLayer = document.getElementById("map-active-route-layer");
  const nodesLayer = document.getElementById("map-nodes-layer");

  roadsLayer.innerHTML = "";
  activeRouteLayer.innerHTML = "";
  nodesLayer.innerHTML = "";

  // Dibujar red base de carreteras
  MAP_ROADS.forEach(([aId, bId]) => {
    const a = getCityById(aId);
    const b = getCityById(bId);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", a.x);
    line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x);
    line.setAttribute("y2", b.y);
    roadsLayer.appendChild(line);
  });

  // Dibujar ruta activa DESDE -> HASTA
  const fromCity = getCityById(state.origin);
  const toCity = getCityById(state.destination);
  const metrics = calculateRouteMetrics(state.origin, state.destination, state.transport);

  if (fromCity.id !== toCity.id) {
    const midX = (fromCity.x + toCity.x) / 2;
    const midY = (fromCity.y + toCity.y) / 2 - 35;

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${fromCity.x} ${fromCity.y} Q ${midX} ${midY} ${toCity.x} ${toCity.y}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#15803D");
    path.setAttribute("stroke-width", "8");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-dasharray", "14 10");
    activeRouteLayer.appendChild(path);

    // Etiqueta central con distancia estimada
    const pill = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    pill.setAttribute("x", midX - 68);
    pill.setAttribute("y", midY - 22);
    pill.setAttribute("width", "136");
    pill.setAttribute("height", "34");
    pill.setAttribute("rx", "17");
    pill.setAttribute("fill", "#1E3A8A");
    activeRouteLayer.appendChild(pill);

    const distText = document.createElementNS("http://www.w3.org/2000/svg", "text");
    distText.setAttribute("x", midX);
    distText.setAttribute("y", midY);
    distText.setAttribute("text-anchor", "middle");
    distText.setAttribute("fill", "#FFFFFF");
    distText.setAttribute("font-size", "15");
    distText.setAttribute("font-weight", "700");
    distText.textContent = `${metrics.distanceKm} km`;
    activeRouteLayer.appendChild(distText);
  }

  // Dibujar puntos de ciudades
  CITIES.forEach((city) => {
    const isOrigin = city.id === state.origin;
    const isDest = city.id === state.destination;

    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "map-node");
    g.setAttribute("tabindex", "0");
    g.setAttribute("role", "button");
    g.setAttribute("aria-label", `Seleccionar ${city.name} como destino`);

    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("class", "city-dot");
    circle.setAttribute("cx", city.x);
    circle.setAttribute("cy", city.y);
    circle.setAttribute("r", isOrigin || isDest ? "15" : "11");
    circle.setAttribute("fill", isDest ? "#15803D" : isOrigin ? "#1D4ED8" : "#FFFFFF");
    circle.setAttribute("stroke", isDest ? "#166534" : "#1E3A8A");
    circle.setAttribute("stroke-width", "4");

    const labelBg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    const labelWidth = city.name.length * 10 + 20;
    labelBg.setAttribute("x", city.x - labelWidth / 2);
    labelBg.setAttribute("y", city.y + 18);
    labelBg.setAttribute("width", labelWidth);
    labelBg.setAttribute("height", "28");
    labelBg.setAttribute("rx", "8");
    labelBg.setAttribute("fill", isDest ? "#15803D" : isOrigin ? "#1E3A8A" : "#FFFFFF");
    labelBg.setAttribute("stroke", "#1E3A8A");
    labelBg.setAttribute("stroke-width", "1.5");

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", city.x);
    text.setAttribute("y", city.y + 37);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("fill", isOrigin || isDest ? "#FFFFFF" : "#0F172A");
    text.setAttribute("font-size", "15");
    text.setAttribute("font-weight", "700");
    text.textContent = city.name;

    g.appendChild(circle);
    g.appendChild(labelBg);
    g.appendChild(text);

    // Clic o Enter para elegir destino rápidamente
    const selectDestination = () => {
      if (city.id !== state.origin) {
        state.destination = city.id;
        syncAllSelectors();
        updateRouteSummary();
        renderInteractiveMap();
      }
    };
    g.addEventListener("click", selectDestination);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectDestination();
      }
    });

    nodesLayer.appendChild(g);
  });

  // Actualizar banner informativo
  document.getElementById("map-banner-text").textContent =
    fromCity.id === toCity.id
      ? `Origen y destino en ${fromCity.name} — elige otro destino para trazar la ruta`
      : `Ruta desde ${fromCity.name} hasta ${toCity.name} · ${metrics.distanceKm} km (${metrics.durationLabel})`;
}

function applyMapSize() {
  const wrapper = document.getElementById("map-canvas-wrapper");
  const badge = document.getElementById("map-size-badge");
  const viewport = document.getElementById("map-viewport");
  const toggleBtn = document.getElementById("btn-size-toggle");

  wrapper.style.transform = `scale(${state.mapZoom})`;
  badge.textContent = `Size: ${Math.round(state.mapZoom * 100)}%`;

  viewport.classList.toggle("expanded", state.mapExpanded);
  toggleBtn.textContent = state.mapExpanded ? "Size: Vista Normal" : "Size: Ampliar Vista";
}

function openShareModal() {
  const fromName = getCityById(state.origin).name;
  const toName = getCityById(state.destination).name;
  const shareUrl = `https://rutafacil.app/ruta?desde=${state.origin}&hasta=${state.destination}`;

  document.getElementById("share-route-summary").textContent =
    `Estás compartiendo la ruta desde ${fromName} hasta ${toName}.`;
  document.getElementById("share-link-input").value = shareUrl;
  document.getElementById("share-feedback").textContent = "";
  document.getElementById("share-modal").classList.remove("hidden");
}

function closeShareModal() {
  document.getElementById("share-modal").classList.add("hidden");
}

// =========================================================
// PANTALLA 3: FILTRAR VIAJES, ALEATORIO, AMIGOS Y 5 ESTRELLAS
// =========================================================

function getFilteredTrips() {
  const query = state.searchText.trim().toLowerCase();

  return TRIPS_CATALOG.filter((trip) => {
    const matchesCategory =
      state.selectedCategory === "todos" || trip.categories.includes(state.selectedCategory);

    const destName = getCityById(trip.destination).name.toLowerCase();
    const matchesSearch =
      query === "" ||
      trip.title.toLowerCase().includes(query) ||
      trip.description.toLowerCase().includes(query) ||
      destName.includes(query) ||
      trip.categories.some((cat) => cat.includes(query));

    return matchesCategory && matchesSearch;
  });
}

function renderFilteredTrips() {
  const listEl = document.getElementById("filtered-trips-list");
  const countEl = document.getElementById("results-count");
  const trips = getFilteredTrips();

  countEl.textContent = `${trips.length} ${trips.length === 1 ? "resultado" : "resultados"}`;
  listEl.innerHTML = "";

  if (trips.length === 0) {
    listEl.innerHTML = `
      <div class="trip-card">
        <h3>No encontramos viajes con ese filtro</h3>
        <p>Prueba otra palabra clave o selecciona "Todos" para ver más destinos.</p>
      </div>
    `;
    return;
  }

  trips.forEach((trip) => {
    const card = document.createElement("article");
    card.className = "trip-card";

    const tagsHtml = trip.categories
      .map((cat) => `<span class="trip-tag">${cat}</span>`)
      .join("");

    card.innerHTML = `
      <div>
        <div class="trip-tags">${tagsHtml}</div>
        <h3>${trip.title}</h3>
        <p>${trip.description}</p>
      </div>
      <div class="trip-card-footer">
        <span class="trip-price">Desde ${formatMoney(trip.estimatedCost)}</span>
        <button type="button" class="btn-blue select-trip-btn">Elegir Ruta</button>
      </div>
    `;

    card.querySelector(".select-trip-btn").addEventListener("click", () => {
      loadTripIntoPlanner(trip.origin, trip.destination);
    });

    listEl.appendChild(card);
  });
}

function showRandomTrip() {
  const pool = getFilteredTrips();
  const source = pool.length > 0 ? pool : TRIPS_CATALOG;
  const randomTrip = source[Math.floor(Math.random() * source.length)];

  const box = document.getElementById("special-result-box");
  box.classList.remove("hidden");
  box.innerHTML = `
    <h3>Viaje Aleatorio Sugerido para Ti</h3>
    <p><strong>${randomTrip.title}</strong> — ${randomTrip.description}</p>
    <p style="margin-top:8px;">Costo estimado: <strong>${formatMoney(randomTrip.estimatedCost)}</strong></p>
    <div style="margin-top:16px; display:flex; gap:12px; flex-wrap:wrap;">
      <button type="button" id="btn-go-random" class="btn-green">Ver Detalle de esta Ruta</button>
      <button type="button" id="btn-map-random" class="btn-blue">Ver en el Mapa</button>
    </div>
  `;

  document.getElementById("btn-go-random").addEventListener("click", () => {
    loadTripIntoPlanner(randomTrip.origin, randomTrip.destination);
  });
  document.getElementById("btn-map-random").addEventListener("click", () => {
    state.origin = randomTrip.origin;
    state.destination = randomTrip.destination;
    syncAllSelectors();
    updateRouteSummary();
    switchScreen("mapa");
  });
}

function showFriendsRecommendations() {
  const box = document.getElementById("special-result-box");
  box.classList.remove("hidden");

  const topRecs = TRIPS_CATALOG.slice(0, 3);
  const cardsHtml = topRecs
    .map(
      (trip) => `
      <div class="friend-rec-card">
        <p><strong>${trip.recommendedBy}</strong> recomienda:</p>
        <h4 style="margin:6px 0; color:#1E3A8A;">${trip.title}</h4>
        <p style="margin-bottom:12px;">"${trip.friendNote}"</p>
        <button type="button" class="btn-green friend-choose-btn" data-origin="${trip.origin}" data-dest="${trip.destination}">
          Elegir esta recomendación
        </button>
      </div>
    `
    )
    .join("");

  box.innerHTML = `
    <h3>Recomendaciones de tus Amigos en Ruta Fácil</h3>
    <p>Descubre destinos que tus contactos ya disfrutaron y recomiendan.</p>
    <div class="friend-rec-grid">${cardsHtml}</div>
  `;

  box.querySelectorAll(".friend-choose-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      loadTripIntoPlanner(btn.dataset.origin, btn.dataset.dest);
    });
  });
}

function renderPreviousTrips() {
  const container = document.getElementById("previous-trips-list");
  container.innerHTML = "";

  state.previousTrips.forEach((trip) => {
    const item = document.createElement("article");
    item.className = "history-item";

    let starsHtml = "";
    for (let star = 1; star <= 5; star++) {
      const filled = star <= trip.rating ? "filled" : "";
      starsHtml += `
        <button
          type="button"
          class="star-btn ${filled}"
          data-trip-id="${trip.id}"
          data-star="${star}"
          aria-label="Calificar ${trip.route} con ${star} de 5 estrellas"
        >★</button>
      `;
    }

    item.innerHTML = `
      <div class="history-info">
        <h3>${trip.route}</h3>
        <p class="history-meta">Fecha: ${trip.date} · Motivo: ${trip.motive}</p>
      </div>
      <div class="star-rating-box">
        <div class="stars-row" role="group" aria-label="Clasificación de 5 estrellas">
          ${starsHtml}
        </div>
        <span class="rating-label">${trip.rating} de 5 estrellas</span>
      </div>
    `;

    item.querySelectorAll(".star-btn").forEach((starBtn) => {
      starBtn.addEventListener("click", () => {
        const newRating = Number(starBtn.dataset.star);
        trip.rating = newRating;
        savePreviousTrips();
        renderPreviousTrips();
      });
    });

    container.appendChild(item);
  });
}

function loadTripIntoPlanner(originId, destId) {
  state.origin = originId;
  state.destination = destId;
  syncAllSelectors();
  updateRouteSummary();
  switchScreen("seleccion");
}

function syncAllSelectors() {
  document.getElementById("route-origin").value = state.origin;
  document.getElementById("route-destination").value = state.destination;
  document.getElementById("map-from").value = state.origin;
  document.getElementById("map-to").value = state.destination;
}

// =========================================================
// INICIALIZACIÓN Y EVENTOS
// =========================================================

function initApp() {
  populateCitySelects();
  updateRouteSummary();
  renderInteractiveMap();
  applyMapSize();
  renderFilteredTrips();
  renderPreviousTrips();

  // Navegación barra principal
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
  });

  // Eventos Pantalla 1: Selección de Ruta
  document.getElementById("route-origin").addEventListener("change", (e) => {
    state.origin = e.target.value;
    syncMapControls();
    updateRouteSummary();
  });

  document.getElementById("route-destination").addEventListener("change", (e) => {
    state.destination = e.target.value;
    syncMapControls();
    updateRouteSummary();
  });

  document.getElementById("route-transport").addEventListener("change", (e) => {
    state.transport = e.target.value;
    updateRouteSummary();
  });

  document.getElementById("route-roundtrip").addEventListener("change", (e) => {
    state.roundTrip = e.target.checked;
    updateRouteSummary();
  });

  document.getElementById("btn-start-navigation").addEventListener("click", () => {
    switchScreen("mapa");
  });

  // Eventos Pantalla 2: Mapa y botones Size / Compartir
  document.getElementById("map-from").addEventListener("change", (e) => {
    state.origin = e.target.value;
    syncAllSelectors();
    updateRouteSummary();
    renderInteractiveMap();
  });

  document.getElementById("map-to").addEventListener("change", (e) => {
    state.destination = e.target.value;
    syncAllSelectors();
    updateRouteSummary();
    renderInteractiveMap();
  });

  document.getElementById("btn-size-up").addEventListener("click", () => {
    state.mapZoom = Math.min(1.6, +(state.mapZoom + 0.15).toFixed(2));
    applyMapSize();
  });

  document.getElementById("btn-size-down").addEventListener("click", () => {
    state.mapZoom = Math.max(0.7, +(state.mapZoom - 0.15).toFixed(2));
    applyMapSize();
  });

  document.getElementById("btn-size-toggle").addEventListener("click", () => {
    state.mapExpanded = !state.mapExpanded;
    applyMapSize();
  });

  document.getElementById("btn-share-route").addEventListener("click", openShareModal);
  document.getElementById("btn-close-modal").addEventListener("click", closeShareModal);

  document.getElementById("share-modal").addEventListener("click", (e) => {
    if (e.target.id === "share-modal") closeShareModal();
  });

  document.getElementById("btn-copy-link").addEventListener("click", () => {
    const input = document.getElementById("share-link-input");
    input.select();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(input.value).catch(() => {});
    }
    document.getElementById("share-feedback").textContent =
      "Enlace de ruta copiado correctamente.";
  });

  document.querySelectorAll(".friend-share-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const friend = btn.dataset.friend;
      document.getElementById("share-feedback").textContent =
        `Ruta enviada a ${friend} con éxito.`;
    });
  });

  // Eventos Pantalla 3: Filtrar Viajes
  document.getElementById("filter-search").addEventListener("input", (e) => {
    state.searchText = e.target.value;
    renderFilteredTrips();
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.selectedCategory = chip.dataset.category;
      document.querySelectorAll(".chip-btn").forEach((c) => {
        const active = c === chip;
        c.classList.toggle("active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      renderFilteredTrips();
    });
  });

  document.getElementById("btn-random-trip").addEventListener("click", showRandomTrip);
  document.getElementById("btn-friends-rec").addEventListener("click", showFriendsRecommendations);

  document.getElementById("btn-reset-filters").addEventListener("click", () => {
    state.selectedCategory = "todos";
    state.searchText = "";
    document.getElementById("filter-search").value = "";
    document.getElementById("special-result-box").classList.add("hidden");
    document.querySelectorAll(".chip-btn").forEach((c) => {
      const isAll = c.dataset.category === "todos";
      c.classList.toggle("active", isAll);
      c.setAttribute("aria-pressed", String(isAll));
    });
    renderFilteredTrips();
  });
}

document.addEventListener("DOMContentLoaded", initApp);