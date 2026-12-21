import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// Cargar .env manualmente si existe (cero dependencias)
const envPath = path.join(rootDir, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

const dataPath = path.join(rootDir, "data", "turismo-colombia.json");
const turismoData = JSON.parse(fs.readFileSync(dataPath, "utf8"));

/**
 * Responde consultas en lenguaje natural usando Gemini (si hay API key)
 * o el motor local basado en el repositorio oficial.
 */
export async function responderConsultaNatural(pregunta) {
  if (GEMINI_API_KEY) {
    try {
      const prompt = `Eres guIA tour, el asistente oficial de turismo en Colombia. Responde de forma clara, amable y concisa basándote ÚNICAMENTE en estos datos oficiales:\n${JSON.stringify(turismoData)}\n\nPregunta del usuario: ${pregunta}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        }
      );
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch (err) {
      console.warn("Fallback a motor local por error en Gemini:", err.message);
    }
  }

  // Motor local sobre el repositorio
  const q = pregunta.toLowerCase();
  if (q === "/start" || q.includes("hola")) {
    return (
      "🇨🇴 ¡Hola! Soy *guIA tour*, tu bot oficial de turismo en Colombia.\n\n" +
      "Puedes preguntarme en lenguaje natural o usar comandos:\n" +
      "• /regiones — Las 6 regiones turísticas oficiales\n" +
      "• /pueblos — Los 18 Pueblos Patrimonio (FONTUR)\n" +
      "• /parques — Parques Nacionales Naturales habilitados\n" +
      "• /fuentes — Fuentes oficiales del repositorio"
    );
  }
  if (q.startsWith("/regiones") || q.includes("region")) {
    return (
      "🗺️ *6 Regiones Turísticas Oficiales (Colombia Travel):*\n\n" +
      turismoData.regiones.map((r, i) => `${i + 1}. *${r.nombre}* — _${r.lema}_\n   Destinos: ${r.destinos_principales.join(", ")}`).join("\n\n")
    );
  }
  if (q.startsWith("/pueblos") || q.includes("pueblo") || q.includes("patrimonio")) {
    const matches = turismoData.pueblos_patrimonio.filter(
      p => q.includes(p.departamento.toLowerCase()) || q.includes(p.nombre.toLowerCase())
    );
    const lista = matches.length > 0 ? matches : turismoData.pueblos_patrimonio;
    return (
      `🏘️ *Red Turística de Pueblos Patrimonio (${lista.length}):*\n\n` +
      lista.map(p => `• ${p.nombre} (${p.departamento})`).join("\n")
    );
  }
  if (q.startsWith("/parques") || q.includes("parque") || q.includes("ecoturismo")) {
    return (
      "🌿 *Parques Nacionales Naturales destacados:*\n\n" +
      turismoData.parques_nacionales.map(p => `• *${p.nombre}* (${p.ubicacion}): ${p.nota_oficial}`).join("\n\n")
    );
  }
  if (q.startsWith("/fuentes") || q.includes("fuente")) {
    return (
      "📚 *Fuentes Oficiales Verificadas:*\n\n" +
      turismoData.metadata.fuentes_oficiales.map(f => `• *${f.nombre}*: ${f.url}`).join("\n")
    );
  }
  if (q.includes("ballena")) {
    return "🐋 El avistamiento de ballenas jorobadas se realiza en el Pacífico Colombiano (PNN Utría en Chocó, Bahía Málaga en Valle del Cauca e Isla Gorgona en Cauca), entre julio y octubre.";
  }

  const region = turismoData.regiones.find(
    r => r.nombre.toLowerCase().includes(q) || r.destinos_principales.some(d => d.toLowerCase().includes(q))
  );
  if (region) {
    return `📍 *${region.nombre}* (_${region.lema}_)\n${region.descripcion}\n\nDestinos: ${region.destinos_principales.join(", ")}`;
  }

  return "No encontré una coincidencia exacta en el repositorio. Prueba preguntando por regiones, Pueblos Patrimonio (ej. 'pueblos en Boyacá'), Parques Nacionales o avistamiento de ballenas.";
}

async function startTelegramPolling() {
  if (!TELEGRAM_TOKEN) {
    console.error("❌ Falta TELEGRAM_BOT_TOKEN en el archivo .env. Copia .env.example a .env y agrega tu token de @BotFather.");
    process.exit(1);
  }

  const apiBase = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;
  let offset = 0;
  console.log("🤖 guIA tour está escuchando mensajes en Telegram...");

  while (true) {
    try {
      const res = await fetch(`${apiBase}/getUpdates?offset=${offset}&timeout=30`);
      const data = await res.json();
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          const msg = update.message;
          if (!msg?.text) continue;
          const respuesta = await responderConsultaNatural(msg.text);
          await fetch(`${apiBase}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: msg.chat.id,
              text: respuesta,
              parse_mode: "Markdown",
            }),
          });
        }
      }
    } catch (err) {
      console.error("Error en polling de Telegram:", err.message);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
}

// Solo iniciar polling si se ejecuta directamente
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startTelegramPolling();
}
