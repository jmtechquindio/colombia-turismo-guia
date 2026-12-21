let turismoData = null;
let currentLang = localStorage.getItem("guia_lang") || "es";

const i18n = {
  es: {
    nav_regions: "Regiones",
    nav_towns: "Pueblos Patrimonio",
    nav_parks: "Parques Nacionales",
    nav_sources: "Fuentes Oficiales",
    btn_ai: "💬 Asistente IA",
    hero_badge: "Información 100% Verificada • Fuentes Oficiales",
    hero_title: "Descubre la magia de <span>Colombia</span>",
    hero_desc: "Explora las 6 regiones turísticas oficiales, los 18 Pueblos Patrimonio y los Parques Nacionales Naturales con la ayuda de nuestro asistente inteligente.",
    hero_explore: "Explorar Destinos",
    hero_ask: "Preguntar a guIA tour",
    sec_regions_title: "Las 6 Regiones Turísticas Oficiales",
    sec_regions_sub: "Clasificación estratégica según ProColombia / Colombia Travel",
    sec_towns_title: "Red Turística de Pueblos Patrimonio",
    sec_towns_sub: "18 municipios emblemáticos reconocidos por el MinCIT y FONTUR",
    search_placeholder: "Buscar pueblo o departamento (ej. Boyacá, Barichara)...",
    sec_parks_title: "Parques Nacionales Naturales (Ecoturismo)",
    sec_parks_sub: "Áreas protegidas destacadas habilitadas por Parques Nacionales Naturales de Colombia",
    sec_rec_title: "📋 Recomendaciones Oficiales antes de viajar",
    sec_sources_title: "Fuentes Oficiales Verificadas",
    sec_sources_sub: "Todos los datos de este portal provienen de entidades oficiales del Estado colombiano",
    footer_text: "Repositorio abierto de Turismo en Colombia • Datos oficiales de Colombia Travel, MinCIT, FONTUR y PNNC.",
    ai_title: "guIA tour — Asistente IA",
    ai_sub: "Consultas en lenguaje natural",
    ai_welcome: "¡Hola! Soy <strong>guIA tour</strong>, tu asistente oficial de turismo en Colombia. Pregúntame sobre regiones, destinos, Pueblos Patrimonio, Parques Nacionales o recomendaciones de viaje.",
    chip_1: "6 Regiones",
    chip_2: "Pueblos en Boyacá",
    chip_3: "Avistamiento de ballenas",
    ai_placeholder: "Escribe tu consulta sobre Colombia...",
    ai_send: "Enviar",
  },
  en: {
    nav_regions: "Regions",
    nav_towns: "Heritage Towns",
    nav_parks: "National Parks",
    nav_sources: "Official Sources",
    btn_ai: "💬 AI Assistant",
    hero_badge: "100% Verified Information • Official Sources",
    hero_title: "Discover the magic of <span>Colombia</span>",
    hero_desc: "Explore the 6 official tourist regions, the 18 Heritage Towns, and the National Natural Parks with our intelligent assistant.",
    hero_explore: "Explore Destinations",
    hero_ask: "Ask guIA tour",
    sec_regions_title: "The 6 Official Tourist Regions",
    sec_regions_sub: "Strategic classification by ProColombia / Colombia Travel",
    sec_towns_title: "Heritage Towns Tourist Network",
    sec_towns_sub: "18 emblematic municipalities recognized by MinCIT and FONTUR",
    search_placeholder: "Search town or department (e.g. Boyacá, Barichara)...",
    sec_parks_title: "National Natural Parks (Ecotourism)",
    sec_parks_sub: "Featured protected areas open for ecotourism by Parques Nacionales Naturales de Colombia",
    sec_rec_title: "📋 Official Travel Recommendations",
    sec_sources_title: "Verified Official Sources",
    sec_sources_sub: "All data on this portal comes from official Colombian government institutions",
    footer_text: "Open Tourism Repository for Colombia • Official data from Colombia Travel, MinCIT, FONTUR, and PNNC.",
    ai_title: "guIA tour — AI Assistant",
    ai_sub: "Natural language queries",
    ai_welcome: "Hello! I'm <strong>guIA tour</strong>, your official Colombia tourism assistant. Ask me about regions, destinations, Heritage Towns, National Parks, or travel tips.",
    chip_1: "6 Regions",
    chip_2: "Towns in Boyacá",
    chip_3: "Whale watching",
    ai_placeholder: "Ask anything about Colombia...",
    ai_send: "Send",
  }
};

function applyLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("guia_lang", lang);
  document.documentElement.lang = lang;

  const toggleBtn = document.getElementById("lang-toggle");
  if (toggleBtn) toggleBtn.textContent = lang === "es" ? "EN" : "ES";
  const aiToggleBtn = document.getElementById("ai-lang-toggle");
  if (aiToggleBtn) aiToggleBtn.textContent = lang === "es" ? "EN" : "ES";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang][key]) el.innerHTML = i18n[lang][key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (i18n[lang][key]) el.setAttribute("placeholder", i18n[lang][key]);
  });

  const chipQueries = lang === "en"
    ? ["What are the 6 regions of Colombia?", "Which Heritage Towns are in Boyacá?", "Where to go whale watching in Colombia?"]
    : ["¿Cuáles son las 6 regiones de Colombia?", "¿Qué Pueblos Patrimonio hay en Boyacá?", "¿Dónde ver ballenas en Colombia?"];
  document.querySelectorAll(".ai-suggestions .chip").forEach((chip, idx) => {
    if (chipQueries[idx]) chip.setAttribute("data-q", chipQueries[idx]);
  });

  if (turismoData) renderAll();
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  applyLanguage(currentLang === "es" ? "en" : "es");
});
document.getElementById("ai-lang-toggle").addEventListener("click", () => {
  applyLanguage(currentLang === "es" ? "en" : "es");
});

async function loadData() {
  try {
    const res = await fetch("../data/turismo-colombia.json");
    if (!res.ok) throw new Error("No se pudo cargar JSON");
    turismoData = await res.json();
  } catch (err) {
    console.warn("Cargando datos de respaldo locales:", err.message);
    turismoData = {
      metadata: {
        fuentes_oficiales: [
          { nombre: "Colombia Travel (ProColombia)", url: "https://colombia.travel/", descripcion: "Portal oficial de turismo de Colombia." },
          { nombre: "MinCIT / CITUR", url: "https://www.mincit.gov.co/", descripcion: "Ministerio de Comercio, Industria y Turismo." },
          { nombre: "FONTUR", url: "https://fontur.com.co/", descripcion: "Red Turística de Pueblos Patrimonio." },
          { nombre: "Parques Nacionales Naturales", url: "https://www.parquesnacionales.gov.co/", descripcion: "Áreas protegidas habilitadas para ecoturismo." }
        ]
      },
      regiones: [],
      pueblos_patrimonio: [],
      parques_nacionales: [],
      recomendaciones_oficiales: []
    };
  }
  renderAll();
}

function renderAll() {
  const isEn = currentLang === "en";
  const regGrid = document.getElementById("regiones-grid");
  regGrid.innerHTML = turismoData.regiones.map(r => `
    <article class="card card-with-img">
      ${r.imagen ? `<img src="${r.imagen}" alt="${isEn && r.nombre_en ? r.nombre_en : r.nombre}" class="card-img" loading="lazy" />` : ""}
      <div class="card-body">
        <h3>${isEn && r.nombre_en ? r.nombre_en : r.nombre}</h3>
        <div class="lema">${isEn && r.lema_en ? r.lema_en : r.lema}</div>
        <p>${isEn && r.descripcion_en ? r.descripcion_en : r.descripcion}</p>
        <div class="tags">
          ${r.destinos_principales.map(d => `<span class="tag">${d}</span>`).join("")}
        </div>
        ${r.credito ? `<small class="img-credit">${isEn ? "Photo" : "Foto"}: ${r.credito}</small>` : ""}
      </div>
    </article>
  `).join("");

  renderPueblos("");

  const parqGrid = document.getElementById("parques-grid");
  parqGrid.innerHTML = turismoData.parques_nacionales.map(p => `
    <article class="card card-with-img">
      ${p.imagen ? `<img src="${p.imagen}" alt="${p.nombre}" class="card-img" loading="lazy" />` : ""}
      <div class="card-body">
        <h3>${p.nombre}</h3>
        <div class="lema">📍 ${p.ubicacion}</div>
        <p><strong>${isEn ? "Ecosystem" : "Ecosistema"}:</strong> ${isEn && p.ecosistema_en ? p.ecosistema_en : p.ecosistema}</p>
        <p>${isEn && p.nota_oficial_en ? p.nota_oficial_en : p.nota_oficial}</p>
        <small class="img-credit">${isEn ? "Photo" : "Foto"}: Wikimedia Commons (CC)</small>
      </div>
    </article>
  `).join("");

  const recList = document.getElementById("recomendaciones-list");
  const recs = (isEn && turismoData.recomendaciones_oficiales_en) ? turismoData.recomendaciones_oficiales_en : turismoData.recomendaciones_oficiales;
  recList.innerHTML = recs.map(rec => `<li>${rec}</li>`).join("");

  const fuentesGrid = document.getElementById("fuentes-grid");
  fuentesGrid.innerHTML = turismoData.metadata.fuentes_oficiales.map(f => `
    <article class="card">
      <h3>${f.nombre}</h3>
      <p>${f.descripcion}</p>
      <a href="${f.url}" target="_blank" rel="noopener noreferrer" class="tag">Visitar sitio oficial ↗</a>
    </article>
  `).join("");
}

function renderPueblos(filter) {
  const q = filter.trim().toLowerCase();
  const filtered = turismoData.pueblos_patrimonio.filter(p =>
    p.nombre.toLowerCase().includes(q) || p.departamento.toLowerCase().includes(q)
  );
  const grid = document.getElementById("pueblos-grid");
  grid.innerHTML = filtered.map(p => `
    <div class="pueblo-item">
      <strong>${p.nombre}</strong>
      <span>${p.departamento}</span>
    </div>
  `).join("") || "<p>No se encontraron pueblos con ese criterio.</p>";
}

document.getElementById("pueblo-search").addEventListener("input", e => renderPueblos(e.target.value));

// Motor de Asistente IA Interno (Búsqueda semántica bilingüe sobre datos oficiales)
function responderConsulta(pregunta) {
  if (!turismoData) return currentLang === "en" ? "Loading official knowledge base..." : "Cargando base de conocimiento oficial...";
  const q = pregunta.toLowerCase();
  const isEn = currentLang === "en";

  if (q.includes("region") || q.includes("regiones")) {
    return (isEn ? "According to Colombia Travel, Colombia has 6 official tourist regions:\n" : "Según Colombia Travel, Colombia tiene 6 regiones turísticas oficiales:\n") +
      turismoData.regiones.map((r, i) => `${i + 1}. ${r.nombre}: ${r.lema}`).join("\n");
  }

  if (q.includes("pueblo") || q.includes("patrimonio") || q.includes("town") || q.includes("heritage")) {
    const matches = turismoData.pueblos_patrimonio.filter(p =>
      q.includes(p.departamento.toLowerCase()) || q.includes(p.nombre.toLowerCase())
    );
    if (matches.length > 0) {
      return (isEn ? "Heritage Towns found:\n" : "Pueblos Patrimonio encontrados:\n") +
        matches.map(m => `• ${m.nombre} (${m.departamento})`).join("\n");
    }
    return isEn
      ? `The Heritage Towns Tourist Network (FONTUR) includes ${turismoData.pueblos_patrimonio.length} official municipalities, such as Barichara, Villa de Leyva, Mompox, and Jardín. Ask me about a specific department.`
      : `La Red Turística de Pueblos Patrimonio (FONTUR) cuenta con ${turismoData.pueblos_patrimonio.length} municipios oficiales, entre ellos: Barichara, Villa de Leyva, Mompox y Jardín. Pregúntame por un departamento específico.`;
  }

  if (q.includes("parque") || q.includes("ecoturismo") || q.includes("naturaleza") || q.includes("park") || q.includes("nature")) {
    const match = turismoData.parques_nacionales.find(p => q.includes(p.nombre.toLowerCase().replace("pnn ", "")));
    if (match) {
      return `🌿 ${match.nombre} (${match.ubicacion})\n${isEn ? "Ecosystem" : "Ecosistema"}: ${match.ecosistema}\n${isEn ? "Official note" : "Nota oficial"}: ${match.nota_oficial}`;
    }
    return (isEn ? "Featured National Natural Parks open for ecotourism:\n" : "Parques Nacionales Naturales habilitados destacados:\n") +
      turismoData.parques_nacionales.map(p => `• ${p.nombre} (${p.ubicacion})`).join("\n") +
      (isEn ? "\n\nAlways check park openings at parquesnacionales.gov.co." : "\n\nRecuerda verificar aperturas en parquesnacionales.gov.co.");
  }

  if (q.includes("ballena") || q.includes("whale")) {
    return isEn
      ? "🐋 Humpback whale watching takes place on the Colombian Pacific coast (Utría National Park in Chocó, Bahía Málaga in Valle del Cauca, and Gorgona Island in Cauca), mainly from July to October."
      : "🐋 El avistamiento de ballenas jorobadas se realiza en el Pacífico Colombiano (PNN Utría en Chocó, Bahía Málaga en Valle del Cauca e Isla Gorgona en Cauca), principalmente entre julio y octubre.";
  }

  if (q.includes("fuente") || q.includes("oficial") || q.includes("source")) {
    return (isEn ? "Official sources for this portal:\n" : "Fuentes oficiales de este portal:\n") +
      turismoData.metadata.fuentes_oficiales.map(f => `• ${f.nombre}: ${f.url}`).join("\n");
  }

  const regionMatch = turismoData.regiones.find(r =>
    r.nombre.toLowerCase().includes(q) ||
    r.destinos_principales.some(d => d.toLowerCase().includes(q)) ||
    r.experiencias.some(e => q.includes(e.toLowerCase()))
  );
  if (regionMatch) {
    return `📍 ${isEn && regionMatch.nombre_en ? regionMatch.nombre_en : regionMatch.nombre} (${isEn && regionMatch.lema_en ? regionMatch.lema_en : regionMatch.lema})\n${isEn && regionMatch.descripcion_en ? regionMatch.descripcion_en : regionMatch.descripcion}\n${isEn ? "Main destinations" : "Destinos principales"}: ${regionMatch.destinos_principales.join(", ")}.`;
  }

  // Búsqueda inteligente por municipio o departamento (normalizando tildes)
  const norm = str => str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const nq = norm(pregunta).replace(/[¿?¡!.,]/g, "").trim();
  const stopWords = new Set(["que", "hay", "en", "de", "la", "el", "los", "las", "para", "visitar", "turismo", "municipio", "departamento", "sobre", "what", "to", "do", "in", "about", "visit"]);
  const terms = nq.split(/\s+/).filter(t => t.length >= 3 && !stopWords.has(t));

  if (terms.length > 0) {
    const regHits = turismoData.regiones.filter(r =>
      terms.some(t => norm(r.nombre).includes(t) || r.destinos_principales.some(d => norm(d).includes(t)))
    );
    const puebloHits = turismoData.pueblos_patrimonio.filter(p =>
      terms.some(t => norm(p.nombre).includes(t) || norm(p.departamento).includes(t))
    );
    const parqueHits = turismoData.parques_nacionales.filter(p =>
      terms.some(t => norm(p.nombre).includes(t) || norm(p.ubicacion).includes(t))
    );
    const deptoHits = (turismoData.departamentos || []).filter(d =>
      terms.some(t => norm(d.nombre).includes(t) || norm(d.capital).includes(t) || norm(d.atractivos).includes(t))
    );

    if (deptoHits.length || regHits.length || puebloHits.length || parqueHits.length) {
      const parts = [];
      if (deptoHits.length) {
        parts.push((isEn ? "📍 Departments:\n" : "📍 Departamentos:\n") + deptoHits.map(d => `• ${d.nombre} (Capital: ${d.capital} | ${d.region}): ${d.atractivos}`).join("\n"));
      }
      if (regHits.length) {
        parts.push((isEn ? "🗺️ Regions:\n" : "🗺️ Regiones:\n") + regHits.map(r => `• ${isEn && r.nombre_en ? r.nombre_en : r.nombre}: ${r.destinos_principales.join(", ")}`).join("\n"));
      }
      if (puebloHits.length) {
        parts.push((isEn ? "🏘️ Heritage Towns:\n" : "🏘️ Pueblos Patrimonio:\n") + puebloHits.map(p => `• ${p.nombre} (${p.departamento})`).join("\n"));
      }
      if (parqueHits.length) {
        parts.push((isEn ? "🌿 National Parks:\n" : "🌿 Parques Nacionales:\n") + parqueHits.map(p => `• ${p.nombre} (${p.ubicacion})`).join("\n"));
      }
      return parts.join("\n\n");
    }
  }

  return isEn
    ? "I can help you with official information about:\n• Colombia's 6 tourist regions\n• The 18 Heritage Towns (e.g., 'Towns in Boyacá')\n• National Natural Parks and ecotourism\n• Whale watching, coffee culture, beaches, or official travel tips."
    : "Puedo ayudarte con información oficial sobre:\n• Las 6 regiones turísticas de Colombia\n• Los 18 Pueblos Patrimonio (por ejemplo: 'Pueblos en Boyacá')\n• Parques Nacionales Naturales y ecoturismo\n• Avistamiento de ballenas, café, playas o recomendaciones oficiales.";
}

// UI del Chat
const widget = document.getElementById("ai-widget");
const floatBtn = document.getElementById("floating-chat-btn");
const openBtn = document.getElementById("open-chat-btn");
const heroBtn = document.getElementById("hero-chat-btn");
const closeBtn = document.getElementById("close-chat-btn");
const messages = document.getElementById("ai-messages");
const form = document.getElementById("ai-form");
const input = document.getElementById("ai-input");

function toggleChat(show) {
  widget.classList.toggle("hidden", !show);
  floatBtn.classList.toggle("hidden", show);
  if (show) input.focus();
}

floatBtn.addEventListener("click", () => toggleChat(true));
openBtn.addEventListener("click", () => toggleChat(true));
heroBtn.addEventListener("click", () => toggleChat(true));
closeBtn.addEventListener("click", () => toggleChat(false));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !widget.classList.contains("hidden")) {
    toggleChat(false);
  }
});

function sendQuestion(text) {
  const userMsg = document.createElement("div");
  userMsg.className = "msg user";
  userMsg.textContent = text;
  messages.appendChild(userMsg);

  const botMsg = document.createElement("div");
  botMsg.className = "msg bot";
  botMsg.textContent = responderConsulta(text);
  messages.appendChild(botMsg);
  messages.scrollTop = messages.scrollHeight;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  sendQuestion(text);
});

document.querySelectorAll(".chip").forEach(chip => {
  chip.addEventListener("click", () => sendQuestion(chip.dataset.q));
});

applyLanguage(currentLang);
loadData();
