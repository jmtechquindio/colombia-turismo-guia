let turismoData = null;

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
  const regGrid = document.getElementById("regiones-grid");
  regGrid.innerHTML = turismoData.regiones.map(r => `
    <article class="card card-with-img">
      ${r.imagen ? `<img src="${r.imagen}" alt="${r.nombre}" class="card-img" loading="lazy" />` : ""}
      <div class="card-body">
        <h3>${r.nombre}</h3>
        <div class="lema">${r.lema}</div>
        <p>${r.descripcion}</p>
        <div class="tags">
          ${r.destinos_principales.map(d => `<span class="tag">${d}</span>`).join("")}
        </div>
        ${r.credito ? `<small class="img-credit">Foto: ${r.credito}</small>` : ""}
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
        <p><strong>Ecosistema:</strong> ${p.ecosistema}</p>
        <p>${p.nota_oficial}</p>
        <small class="img-credit">Foto: Wikimedia Commons (CC)</small>
      </div>
    </article>
  `).join("");

  const recList = document.getElementById("recomendaciones-list");
  recList.innerHTML = turismoData.recomendaciones_oficiales.map(rec => `<li>${rec}</li>`).join("");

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

// Motor de Asistente IA Interno (Búsqueda semántica sobre datos oficiales)
function responderConsulta(pregunta) {
  if (!turismoData) return "Cargando base de conocimiento oficial...";
  const q = pregunta.toLowerCase();

  if (q.includes("region") || q.includes("regiones")) {
    return "Según Colombia Travel, Colombia tiene 6 regiones turísticas oficiales:\n" +
      turismoData.regiones.map((r, i) => `${i + 1}. ${r.nombre}: ${r.lema}`).join("\n");
  }

  if (q.includes("pueblo") || q.includes("patrimonio")) {
    const matches = turismoData.pueblos_patrimonio.filter(p =>
      q.includes(p.departamento.toLowerCase()) || q.includes(p.nombre.toLowerCase())
    );
    if (matches.length > 0) {
      return "Pueblos Patrimonio encontrados:\n" +
        matches.map(m => `• ${m.nombre} (${m.departamento})`).join("\n");
    }
    return `La Red Turística de Pueblos Patrimonio (FONTUR) cuenta con ${turismoData.pueblos_patrimonio.length} municipios oficiales, entre ellos: Barichara, Villa de Leyva, Mompox, Jardín, Salento no está en la lista pero sí Aguadas y Salamina. Pregúntame por un departamento específico.`;
  }

  if (q.includes("parque") || q.includes("ecoturismo") || q.includes("naturaleza")) {
    const match = turismoData.parques_nacionales.find(p => q.includes(p.nombre.toLowerCase().replace("pnn ", "")));
    if (match) {
      return `🌿 ${match.nombre} (${match.ubicacion})\nEcosistema: ${match.ecosistema}\nNota oficial: ${match.nota_oficial}`;
    }
    return "Parques Nacionales Naturales habilitados destacados:\n" +
      turismoData.parques_nacionales.map(p => `• ${p.nombre} (${p.ubicacion})`).join("\n") +
      "\n\nRecuerda verificar aperturas en parquesnacionales.gov.co.";
  }

  if (q.includes("ballena")) {
    return "🐋 El avistamiento de ballenas jorobadas se realiza en el Pacífico Colombiano (PNN Utría en Chocó, Bahía Málaga en Valle del Cauca e Isla Gorgona en Cauca), principalmente entre julio y octubre.";
  }

  if (q.includes("fuente") || q.includes("oficial")) {
    return "Fuentes oficiales de este portal:\n" +
      turismoData.metadata.fuentes_oficiales.map(f => `• ${f.nombre}: ${f.url}`).join("\n");
  }

  // Búsqueda general por coincidencia en regiones o destinos
  const regionMatch = turismoData.regiones.find(r =>
    r.nombre.toLowerCase().includes(q) ||
    r.destinos_principales.some(d => d.toLowerCase().includes(q)) ||
    r.experiencias.some(e => q.includes(e.toLowerCase()))
  );
  if (regionMatch) {
    return `📍 ${regionMatch.nombre} (${regionMatch.lema})\n${regionMatch.descripcion}\nDestinos principales: ${regionMatch.destinos_principales.join(", ")}.`;
  }

  return "Puedo ayudarte con información oficial sobre:\n• Las 6 regiones turísticas de Colombia\n• Los 18 Pueblos Patrimonio (por ejemplo: 'Pueblos en Boyacá')\n• Parques Nacionales Naturales y ecoturismo\n• Avistamiento de ballenas, café, playas o recomendaciones oficiales.";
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

loadData();
