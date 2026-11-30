// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Utilidades comunes para la batería de La Burra.
const os = require("os");
const fs = require("fs");
// Playwright: la ruta de PLAYWRIGHT (carpeta del paquete) o el instalado junto al proyecto.
const { chromium } = (() => {
  for (const p of [process.env.PLAYWRIGHT, "playwright"]) {
    if (!p) continue;
    try { return require(p); } catch { /* siguiente */ }
  }
  throw new Error("No se encuentra playwright: define PLAYWRIGHT con la ruta del paquete");
})();
const path = require("path");

const BASE = process.env.BASE || "http://localhost:4860";
// Resultados, volcados y capturas van a SALIDA (por defecto, carpeta temporal del sistema), nunca al repositorio.
const SALIDA = process.env.SALIDA || path.join(os.tmpdir(), "bateria_burra");
const CAPS = path.join(SALIDA, "caps");
fs.mkdirSync(CAPS, { recursive: true });

async function abrir({ canal = process.env.CANAL || "msedge", ancho = 1366, alto = 768, escala = 1, sinInternet = false, movil = false } = {}) {
  const navegador = await chromium.launch({ channel: canal, headless: true });
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    deviceScaleFactor: escala,
    isMobile: movil,
    hasTouch: movil,
    locale: "es-PE",
  });
  const registro = [];
  if (sinInternet) {
    await contexto.route(/tile\.openstreetmap\.org/, (r) => r.abort());
  }
  const pagina = await contexto.newPage();
  vigilar(pagina, registro);
  return { navegador, contexto, pagina, registro };
}

function vigilar(pagina, registro) {
  pagina.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") {
      const t = m.text();
      // Las teselas bloqueadas a propósito generan errores de red del navegador, no de la app.
      if (/tile\.openstreetmap|ERR_FAILED|ERR_INTERNET|net::/.test(t + (m.location()?.url || ""))) return;
      registro.push(`[${m.type()}] ${t} @ ${m.location()?.url || ""}`);
    }
  });
  pagina.on("pageerror", (e) => registro.push(`[pageerror] ${e.message}`));
}

async function captura(pagina, nombre, completa = false) {
  await pagina.screenshot({ path: path.join(CAPS, nombre + ".png"), fullPage: completa });
}

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

module.exports = { abrir, vigilar, captura, espera, BASE, CAPS, SALIDA, chromium };
