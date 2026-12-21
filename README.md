# 🇨🇴 Colombia Turismo Oficial — Repositorio, Sitio Web y Bot guIA tour

Repositorio con información turística verídica y oficial de Colombia, un sitio web interactivo con **Asistente IA interno** y el bot de Telegram **guIA tour**.

## 📁 Estructura del Proyecto

- `data/turismo-colombia.json`: Base de conocimiento oficial (6 regiones turísticas, 18 Pueblos Patrimonio, Parques Nacionales Naturales habilitados y recomendaciones).
- `data/fuentes-oficiales.md`: Referencias a portales oficiales (`colombia.travel`, `mincit.gov.co`, `fontur.com.co`, `parquesnacionales.gov.co`).
- `web/`: Sitio web responsivo con asistente IA integrado.
- `bot/index.js`: Bot de Telegram **guIA tour** con consultas en lenguaje natural.

## 🚀 Cómo usar

### 1. Sitio Web con Asistente IA
Sirve la carpeta raíz con cualquier servidor estático (por ejemplo, `npx serve .` o `python -m http.server 8080`) y abre `/web/` en tu navegador.

### 2. Bot de Telegram (guIA tour)
1. Crea un bot en Telegram con `@BotFather` y obtén tu token.
2. Copia `.env.example` a `.env` y pega tu `TELEGRAM_BOT_TOKEN` (opcionalmente agrega `GEMINI_API_KEY` para respuestas generativas).
3. Ejecuta:
   ```bash
   npm run bot
   ```
