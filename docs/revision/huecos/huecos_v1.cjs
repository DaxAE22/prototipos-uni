// Batería de huecos de PLAN_DEMO_SIN_FALLOS §3 que no cubren las baterías por módulo (V1).
//
//   node docs/revision/huecos/huecos_v1.cjs <base> [msedge|chrome] [--solo NOMBRE] [--capturas carpeta]
//
// Casos (prefijo H): portada y paso entre módulos; todas las rutas visibles por dirección y con F5;
// 404 propio; Atrás/Adelante cruzando módulos; dos ventanas con módulos distintos y reinicio en una;
// contexto privado nuevo; datos viejos y corruptos en los dos módulos a la vez; sin internet desde el
// arranque y corte a mitad; teselas a 3G; zoom 125 % y 150 % (viewport CSS reducido + escala del
// dispositivo, que es lo que hace el zoom del navegador sobre el diseño); Comedor al tope con dos
// pestañas; otra pestaña al frente 2 min (la oculta real: fondo_real.mjs; --con-ventana = ventana solo en la pantalla secundaria); volcado de textos de
// todas las pantallas visibles con búsqueda de inglés y basura.
// Imprime PASA/FALLA por caso; código 1 si hubo FALLA.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { chromium } = (() => {
  for (const p of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"]) {
    if (!p) continue;
    try { return require(p); } catch { /* siguiente */ }
  }
  throw new Error("No se encuentra playwright: define PLAYWRIGHT con la ruta del paquete");
})();

const args = process.argv.slice(2);
const BASE = args[0];
const CANAL = args[1] && !args[1].startsWith("--") ? args[1] : "msedge";
const opt = (n, d) => { const i = args.indexOf("--" + n); return i === -1 ? d : args[i + 1]; };
const SOLO = opt("solo", null);
const CAPTURAS = opt("capturas", path.join(os.tmpdir(), "huecos_v1"));
const CON_VENTANA = args.includes("--con-ventana");
fs.mkdirSync(CAPTURAS, { recursive: true });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const anotar = (c, ok, d = "") => { resultados.push({ c, ok, d }); console.log(`${ok ? "PASA " : "FALLA"} | ${c}${d ? " | " + d : ""}`); };

const VISIBLES = [
  "/", "/comedor/", "/burra/",
  "/comedor/estudiante/", "/comedor/operador/", "/comedor/admin/", "/comedor/admin/cupos/", "/comedor/admin/analitica/",
  "/burra/estudiante/", "/burra/conductor/", "/burra/admin/", "/burra/admin/indicadores/",
];
const RUTAS_PANTALLA = VISIBLES.filter((r) => r.split("/").filter(Boolean).length >= 2);

function vigilar(p, errores, { permitirRed = false } = {}) {
  p.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const t = m.text() + " " + (m.location()?.url || "");
    if (permitirRed && /tile\.openstreetmap|ERR_INTERNET|ERR_FAILED|ERR_NAME|net::|Failed to load resource/.test(t)) return;
    // Un 404 pedido a propósito lo anota el navegador como recurso fallido: no es fallo de la app.
    if (/Failed to load resource: the server responded with a status of 404/.test(m.text()) && /\/(no-existe|nada)/.test(t)) return;
    errores.push(`${m.type()}: ${m.text()}`);
  });
  p.on("pageerror", (e) => errores.push("pageerror: " + e.message));
}
async function nuevo(nav, o = {}) {
  const ctx = await nav.newContext({ viewport: { width: o.ancho || 1366, height: o.alto || 768 }, deviceScaleFactor: o.escala || 1, locale: "es-PE", isMobile: !!o.movil, hasTouch: !!o.movil });
  const errores = [];
  const p = await ctx.newPage();
  vigilar(p, errores, o);
  return { ctx, p, errores };
}
async function caso(nombre, fn) {
  if (SOLO && !nombre.startsWith(SOLO)) return;
  try {
    const det = await fn();
    anotar(nombre, true, typeof det === "string" ? det : "");
  } catch (e) {
    anotar(nombre, false, String(e.message || e).split("\n")[0].slice(0, 400));
  }
}
async function basura(p) {
  const t = await p.locator("body").innerText();
  const m = t.match(/\b(undefined|NaN|null)\b|\[object Object\]/);
  if (m) throw new Error(`texto basura «${m[0]}» en ${p.url()}`);
}
async function sinErrores(errores, donde) {
  if (errores.length) throw new Error(`consola en ${donde}: ` + errores.join(" | ").slice(0, 300));
}
async function titulo(p) {
  await p.locator("h1").first().waitFor({ timeout: 8000 });
  return (await p.locator("h1").first().innerText()).trim();
}
async function reiniciar(p) {
  await p.getByRole("button", { name: "Reiniciar demo", exact: true }).first().click();
  // Comedor (V2, O1-C G): «Reiniciar la demo» → «Reiniciar ahora». La Burra reinicia sin confirmar.
  const confirmar = p.getByRole("dialog").getByRole("button", { name: "Reiniciar ahora", exact: true });
  if (await confirmar.waitFor({ state: "visible", timeout: 1500 }).then(() => true, () => false)) await confirmar.click();
  await p.getByText("Demo reiniciada", { exact: true }).first().waitFor({ timeout: 4000 });
}
/** V2 (O1-C I/J): los turnos y el ajuste viven en la ventana «Editar almuerzo de hoy». Pone los 4 turnos a 1000 y suma 1500. */
async function topesComedor(p) {
  await p.getByRole("button", { name: "Editar almuerzo de hoy", exact: true }).click();
  const ventana = p.getByRole("dialog", { name: /Editar almuerzo de hoy/i });
  await ventana.getByText("Servicio a editar", { exact: true }).waitFor();
  for (let i = 0; i < 4; i++) {
    await ventana.getByRole("button", { name: /editar turno/i }).nth(i).click();
    const d = p.getByRole("dialog", { name: "Editar turno" });
    await d.locator("#turno-capacidad").fill("1000");
    await d.getByRole("button", { name: /guardar turno/i }).click();
    await d.waitFor({ state: "hidden" });
  }
  await ventana.getByLabel(/variación de raciones/i).fill("1500");
  await ventana.getByLabel(/motivo del ajuste/i).fill("Prueba V2");
  await ventana.getByRole("button", { name: /aplicar ajuste/i }).click();
  await espera(600);
  await p.keyboard.press("Escape");
  await ventana.waitFor({ state: "hidden" });
}

(async () => {
  const nav = await chromium.launch({ channel: CANAL, headless: !CON_VENTANA, args: CON_VENTANA ? ["--window-position=-1900,80", "--window-size=1280,720"] : [] }) /* con ventana: solo en la pantalla secundaria */;
  console.log(`Huecos V1 (pantallas V2) · ${CANAL} ${nav.version()} · ${BASE}`);

  await caso("H1 portada → Comedor → portada → La Burra → portada (enlaces reales)", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    const pasos = [];
    await p.getByRole("link", { name: /Comedor UNI/ }).first().click();
    await p.waitForURL(/\/comedor\/estudiante\/$/); pasos.push(await titulo(p));
    await p.getByRole("link", { name: "Otras demos" }).click();
    await p.waitForURL(BASE + "/"); pasos.push("portada");
    await p.getByRole("link", { name: /La Burra UNI/ }).first().click();
    await p.waitForURL(/\/burra\/estudiante\/$/); pasos.push(await titulo(p));
    await p.getByRole("link", { name: "Otras demos" }).click();
    await p.waitForURL(BASE + "/"); pasos.push("portada");
    await basura(p); await sinErrores(errores, "H1");
    await ctx.close();
    return pasos.join(" → ");
  });

  await caso("H2 cada ruta visible por dirección, con F5 y con su título", async () => {
    const { ctx, p, errores } = await nuevo(nav, { permitirRed: false });
    const vistos = [];
    for (const r of VISIBLES) {
      const res = await p.goto(BASE + r, { waitUntil: "networkidle" });
      if (res.status() !== 200) throw new Error(`${r} → ${res.status()}`);
      const t1 = await titulo(p);
      await p.reload({ waitUntil: "networkidle" });
      const t2 = await titulo(p);
      if (t1 !== t2) throw new Error(`${r}: F5 cambia el título (${t1} / ${t2})`);
      if (/no existe/i.test(t1)) throw new Error(`${r} sirve la 404`);
      // /comedor/ y /burra/ llevan, por diseño, a la pantalla del estudiante.
      const destino = r === "/comedor/" || r === "/burra/" ? r + "estudiante/" : r;
      if (!p.url().endsWith(destino)) throw new Error(`${r} redirige a ${p.url()}`);
      await basura(p);
      vistos.push(`${r}=${t1}`);
    }
    // Sin barra final: el servidor redirige a la ruta con barra.
    const sin = await p.goto(BASE + "/comedor/admin/cupos", { waitUntil: "networkidle" });
    if (!p.url().endsWith("/comedor/admin/cupos/") || sin.status() !== 200) throw new Error("sin barra final no redirige: " + p.url());
    await sinErrores(errores, "H2");
    await ctx.close();
    return `${VISIBLES.length} rutas: ${vistos.join(" · ")}`;
  });

  await caso("H3 rutas inexistentes: 404 propio con salida a la portada", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    const det = [];
    for (const r of ["/no-existe/", "/comedor/nada/", "/burra/admin/nada/", "/comedor/admin/cupos/nada", "/nada.html", "/%E0%A4%A"]) {
      const res = await p.goto(BASE + r, { waitUntil: "networkidle" });
      if (res.status() !== 404) throw new Error(`${r} → ${res.status()}`);
      await p.getByRole("heading", { name: "Esta página no existe en la demo" }).waitFor({ timeout: 5000 });
      det.push(`${r}=404`);
    }
    await p.getByRole("link", { name: "Volver a la portada" }).click();
    await p.waitForURL(BASE + "/");
    await titulo(p);
    // La consola anota el 404 del documento pedido: se filtra por la ruta inventada.
    const propios = errores.filter((e) => !/status of 404/.test(e));
    await sinErrores(propios, "H3");
    await ctx.close();
    return det.join(", ") + " → portada";
  });

  await caso("H4 pantalla oculta (si queda alguna en rutasVisibles.ts)", async () => {
    const src = fs.readFileSync(path.join(__dirname, "..", "..", "..", "src", "compartido", "rutasVisibles.ts"), "utf8");
    const ocultas = [...src.matchAll(/"([^"]+)":\s*false/g)].map((m) => m[1]);
    if (!ocultas.length) return "no queda ninguna pantalla oculta";
    const { ctx, p, errores } = await nuevo(nav);
    for (const r of ocultas) {
      await p.goto(BASE + r, { waitUntil: "networkidle" });
      await espera(800);
      if (p.url().endsWith(r)) throw new Error(`${r} sigue a la vista`);
    }
    await sinErrores(errores, "H4");
    await ctx.close();
    return "ocultas redirigen: " + ocultas.join(", ");
  });

  await caso("H5 Atrás / Adelante cruzando módulos", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    const ruta = ["/", "/comedor/admin/", "/burra/admin/", "/comedor/operador/", "/burra/estudiante/"];
    for (const r of ruta) { await p.goto(BASE + r, { waitUntil: "networkidle" }); await titulo(p); }
    const vistos = [];
    for (let i = 0; i < 4; i++) { await p.goBack({ waitUntil: "networkidle" }); vistos.push(await titulo(p)); }
    for (let i = 0; i < 4; i++) { await p.goForward({ waitUntil: "networkidle" }); vistos.push(await titulo(p)); }
    if (!p.url().endsWith("/burra/estudiante/")) throw new Error("terminó en " + p.url());
    // También con navegación interna (enlaces de rol) y atrás.
    await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: "Transporte" }).click();
    await p.waitForURL(/\/burra\/admin\/$/);
    await p.goBack({ waitUntil: "networkidle" });
    await p.goBack({ waitUntil: "networkidle" });
    vistos.push(await titulo(p));
    await basura(p); await sinErrores(errores, "H5");
    await ctx.close();
    return vistos.join(" · ");
  });

  await caso("H6 dos ventanas con módulos distintos y «Reiniciar demo» en una", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    const q = await ctx.newPage(); vigilar(q, errores);
    await p.goto(BASE + "/comedor/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await q.goto(BASE + "/burra/admin/?reiniciar=1", { waitUntil: "networkidle" });
    // Cambios en las dos.
    await p.getByRole("button", { name: "Reservar ración", exact: true }).click();
    await p.getByRole("button", { name: "Continuar al turno", exact: true }).click();
    await p.getByRole("button", { name: "Revisar resumen", exact: true }).click();
    await p.getByRole("button", { name: "Confirmar reserva", exact: true }).click();
    await p.getByText("Mi reserva (activa)").first().waitFor();
    await q.getByRole("button", { name: "Simular avería unidad 03" }).click();
    await q.getByText(/Abiertas/).first().waitFor();
    await espera(3500);
    // Reinicio en el Comedor: La Burra sigue con su avería.
    await reiniciar(p);
    await espera(1500);
    const burra = await q.evaluate(() => JSON.parse(localStorage.getItem("uni-burra-v2")).state.incidencias.filter((i) => i.estado !== "RESUELTA").length);
    await p.getByText("60 disponibles").first().waitFor();
    // Reinicio en La Burra: el Comedor no se toca.
    await p.getByRole("button", { name: "Reservar ración", exact: true }).click();
    await p.getByRole("button", { name: "Continuar al turno", exact: true }).click();
    await p.getByRole("button", { name: "Revisar resumen", exact: true }).click();
    await p.getByRole("button", { name: "Confirmar reserva", exact: true }).click();
    await p.getByText("Mi reserva (activa)").first().waitFor();
    await q.bringToFront();
    await reiniciar(q);
    await espera(1500);
    await p.bringToFront();
    const tieneReserva = await p.getByText("Mi reserva (activa)").count();
    await q.getByRole("button", { name: "Simular avería unidad 03" }).waitFor();
    await basura(p); await basura(q); await sinErrores(errores, "H6");
    await ctx.close();
    if (burra < 1) throw new Error("el reinicio del Comedor borró la avería de La Burra");
    if (!tieneReserva) throw new Error("el reinicio de La Burra borró la reserva del Comedor");
    return `Burra conserva ${burra} incidencia(s) tras reiniciar el Comedor; el Comedor conserva su reserva tras reiniciar La Burra`;
  });

  await caso("H7 ventana privada nueva (contexto sin datos): las dos apps arrancan en la semilla", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    await p.goto(BASE + "/comedor/estudiante/", { waitUntil: "networkidle" });
    await p.getByText("60 disponibles").first().waitFor();
    await p.goto(BASE + "/burra/estudiante/", { waitUntil: "networkidle" });
    await p.getByText(/Reloj simulado · 06:4/).first().waitFor();
    await sinErrores(errores, "H7");
    await ctx.close();
    return "contexto de Playwright = perfil temporal vacío, como una ventana InPrivate/incógnito";
  });

  await caso("H8 datos viejos y corruptos en los DOS módulos a la vez (4 combinaciones)", async () => {
    const det = [];
    const combos = [
      ["corrupto", "{no es json", "{]]"],
      ["versión vieja", JSON.stringify({ state: { reservas: "x" }, version: 1 }), JSON.stringify({ state: { buses: 7 }, version: 1 })],
      ["vacío", "", ""],
      ["null", "null", "null"],
    ];
    for (const [nombre, c, b] of combos) {
      const { ctx, p, errores } = await nuevo(nav);
      await p.goto(BASE + "/", { waitUntil: "networkidle" });
      await p.evaluate(([c, b]) => {
        localStorage.setItem("uni-comedor-v2", c);
        localStorage.setItem("uni-burra-v2", b);
        localStorage.setItem("uni-comedor-v1", "{viejo");
        localStorage.setItem("uni-burra-v1", "{viejo");
      }, [c, b]);
      await p.goto(BASE + "/comedor/estudiante/", { waitUntil: "networkidle" });
      await p.getByText("60 disponibles").first().waitFor({ timeout: 6000 });
      await basura(p);
      await p.goto(BASE + "/burra/estudiante/", { waitUntil: "networkidle" });
      await p.getByText(/Llega en \d+ min/).first().waitFor({ timeout: 6000 });
      await basura(p);
      await p.goto(BASE + "/comedor/admin/", { waitUntil: "networkidle" });
      await p.getByRole("heading", { name: "Centro de control" }).waitFor();
      await p.goto(BASE + "/burra/admin/", { waitUntil: "networkidle" });
      await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
      await sinErrores(errores, "H8 " + nombre);
      await ctx.close();
      det.push(nombre);
    }
    return det.join(", ") + ": las dos apps arrancan con la semilla";
  });

  await caso("H9 sin internet desde el arranque (solo responde el servidor local)", async () => {
    const det = [];
    for (const [ancho, alto, movil] of [[1366, 768, false], [390, 844, true]]) {
      const { ctx, p, errores } = await nuevo(nav, { ancho, alto, movil, permitirRed: true });
      const local = new URL(BASE).host;
      await ctx.route("**/*", (r) => (new URL(r.request().url()).host === local ? r.continue() : r.abort("internetdisconnected")));
      for (const ruta of ["/", "/comedor/estudiante/?reiniciar=1", "/comedor/operador/", "/comedor/admin/", "/burra/estudiante/?reiniciar=1", "/burra/conductor/", "/burra/admin/", "/burra/admin/indicadores/"]) {
        await p.goto(BASE + ruta, { waitUntil: "load" });
        await titulo(p);
        await espera(ruta.includes("burra") ? 2500 : 600);
        await basura(p);
        if (/\/burra\/(estudiante|admin)\/(\?|$)/.test(ruta)) {
          await p.getByText("Mapa base no disponible sin conexión").first().waitFor({ timeout: 6000 });
          const trazos = await p.locator(".leaflet-overlay-pane path").count();
          const buses = await p.locator(".leaflet-marker-icon").count();
          if (trazos < 1 || buses < 2) throw new Error(`${ruta}: trazos ${trazos}, marcadores ${buses}`);
          det.push(`${ancho}${ruta.split("/")[2]}: ${trazos} trazos/${buses} marcadores`);
          await p.screenshot({ path: path.join(CAPTURAS, `H9_${ancho}_${ruta.split("/")[2]}.png`) });
        }
      }
      // Validar y reportar sin internet.
      await p.goto(BASE + "/comedor/operador/", { waitUntil: "load" });
      await p.getByLabel("Pasa el carnet o escribe el código").fill("20260128J");
      await p.getByLabel("Pasa el carnet o escribe el código").press("Enter");
      await p.getByText("VÁLIDA", { exact: true }).first().waitFor();
      await sinErrores(errores, `H9 ${ancho}`);
      await ctx.close();
    }
    return det.join(" · ");
  });

  await caso("H10 corte de internet a mitad (el mapa conserva trazado, paraderos y buses)", async () => {
    const { ctx, p, errores } = await nuevo(nav, { permitirRed: true });
    let cortado = false;
    const local = new URL(BASE).host;
    await ctx.route("**/*", (r) => (cortado && new URL(r.request().url()).host !== local ? r.abort("internetdisconnected") : r.continue()));
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await espera(2500);
    const conTeselas = await p.locator(".leaflet-tile-loaded").count();
    cortado = true;
    await p.getByRole("button", { name: "Ver ruta completa" }).click();
    for (let i = 0; i < 3; i++) await p.locator(".leaflet-control-zoom-out, [aria-label='Zoom out'], [aria-label='Alejar']").first().click().catch(() => {});
    await espera(2500);
    const trazos = await p.locator(".leaflet-overlay-pane path").count();
    const buses = await p.locator(".leaflet-marker-icon").count();
    await p.getByRole("button", { name: /Villa El Salvador/ }).first().click();
    await espera(1500);
    await p.screenshot({ path: path.join(CAPTURAS, "H10_corte_a_mitad.png") });
    await basura(p); await sinErrores(errores, "H10");
    await ctx.close();
    if (trazos < 1 || buses < 2) throw new Error(`trazos ${trazos}, marcadores ${buses}`);
    return `teselas antes del corte ${conTeselas}; tras el corte y alejar: ${trazos} trazos, ${buses} marcadores`;
  });

  await caso("H11 red lenta (teselas a ritmo 3G: 2,5 s cada una): la pantalla responde", async () => {
    const { ctx, p, errores } = await nuevo(nav, { permitirRed: true });
    await ctx.route(/tile\.openstreetmap\.org/, async (r) => { await espera(2500); await r.continue().catch(() => {}); });
    const cdp = await ctx.newCDPSession(p);
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "domcontentloaded" });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 300, downloadThroughput: (750 * 1024) / 8, uploadThroughput: (250 * 1024) / 8 });
    const t0 = Date.now();
    await p.getByText(/Llega en \d+ min/).first().waitFor({ timeout: 15000 });
    const tEta = Date.now() - t0;
    const t1 = Date.now();
    await p.getByRole("tab", { name: /Avisos/ }).click();
    await p.getByText("Informativo").first().waitFor({ timeout: 3000 });
    const tTab = Date.now() - t1;
    await p.getByRole("tab", { name: /Mapa/ }).click();
    await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: "Transporte" }).click();
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor({ timeout: 15000 });
    await basura(p); await sinErrores(errores, "H11");
    await ctx.close();
    if (tTab > 1500) throw new Error(`la pestaña Avisos tardó ${tTab} ms`);
    return `ETA visible en ${tEta} ms; cambio de pestaña en ${tTab} ms con las teselas aún bajando`;
  });

  await caso("H12 Comedor al tope (4 turnos a 1000, servicio a 2000) y dos pestañas: las simulaciones responden", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    await p.goto(BASE + "/comedor/admin/cupos/?reiniciar=1", { waitUntil: "networkidle" });
    await p.getByText("Servicios, turnos y cupos").first().waitFor();
    await topesComedor(p);
    const q = await ctx.newPage(); vigilar(q, errores);
    await q.goto(BASE + "/comedor/operador/", { waitUntil: "networkidle" });
    await p.goto(BASE + "/comedor/admin/", { waitUntil: "networkidle" });
    const tiempos = [];
    for (let vuelta = 0; vuelta < 2; vuelta++) {
      for (const [b, texto] of [["alta demanda", /alta demanda simulada/i], ["vencimiento", null], ["dos personas", /resultado: dos solicitudes/i]]) {
        const t0 = Date.now();
        await p.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
        if (texto) await p.getByText(texto).first().waitFor({ timeout: 5000 });
        else await espera(50);
        tiempos.push(Date.now() - t0);
        await espera(300);
      }
      // La otra pestaña sigue respondiendo y recibe los cambios.
      const t0 = Date.now();
      await q.getByRole("button", { name: "Usar carnet demo" }).click();
      await q.getByText(/^(VÁLIDA|YA UTILIZADA)/).first().waitFor({ timeout: 5000 });
      tiempos.push(Date.now() - t0);
      await espera(500);
      await reiniciar(p);
      await espera(500);
      if (vuelta === 0) {
        // Tras reiniciar, vuelve la capacidad normal; se repite con los topes otra vez desde la otra pestaña.
        await q.goto(BASE + "/comedor/admin/cupos/", { waitUntil: "networkidle" });
        await topesComedor(q);
        await q.goto(BASE + "/comedor/operador/", { waitUntil: "networkidle" });
        await p.reload({ waitUntil: "networkidle" });
      }
    }
    await basura(p); await basura(q); await sinErrores(errores, "H12");
    await ctx.close();
    const max = Math.max(...tiempos);
    if (max > 3000) throw new Error(`una simulación tardó ${max} ms (${tiempos.join(", ")})`);
    return `tiempos (ms): ${tiempos.join(", ")}`;
  });

  await caso("H13 zoom 125 % y 150 % (1366×768 → 1093×614 y 911×512 CSS, escala 1,25 y 1,5): todas las pantallas sin desborde ni basura", async () => {
    const det = [];
    for (const [ancho, alto, escala] of [[1093, 614, 1.25], [911, 512, 1.5]]) {
      const { ctx, p, errores } = await nuevo(nav, { ancho, alto, escala });
      for (const r of RUTAS_PANTALLA) {
        await p.goto(BASE + r, { waitUntil: "networkidle" });
        await titulo(p);
        await espera(r.includes("burra") ? 1200 : 300);
        const d = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        if (d > 1) throw new Error(`${r} a ${escala}: desborde ${d}px`);
        await basura(p);
      }
      await p.goto(BASE + "/burra/admin/", { waitUntil: "networkidle" });
      await p.screenshot({ path: path.join(CAPTURAS, `H13_burra_admin_${escala}.png`) });
      await sinErrores(errores, `H13 ${escala}`);
      await ctx.close();
      det.push(`${escala * 100}% ok (${RUTAS_PANTALLA.length} pantallas)`);
    }
    return det.join(" · ");
  });

  await caso("H14 otra pestaña al frente 2 minutos y volver (sin ventana: Playwright la deja «visible»; la oculta de verdad la prueba fondo_real.mjs)", async () => {
    const { ctx, p, errores } = await nuevo(nav);
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await espera(4500); // se guarda cada 3 s
    const r0 = await p.evaluate(() => JSON.parse(localStorage.getItem("uni-burra-v2")).state.reloj);
    const otra = await ctx.newPage();
    await otra.goto(BASE + "/", { waitUntil: "networkidle" });
    await otra.bringToFront();
    await espera(1000);
    const vis = await p.evaluate(() => document.visibilityState);
    await espera(120000);
    await p.bringToFront();
    await espera(3000);
    const r1 = await p.evaluate(() => JSON.parse(localStorage.getItem("uni-burra-v2")).state.reloj);
    const eta = await p.getByText(/Llega en \d+ min|Llegando|Ya pasó por tu paradero/).first().innerText();
    await p.getByRole("tab", { name: /Avisos/ }).click();
    await p.getByRole("tab", { name: /Mapa/ }).click();
    await basura(p); await sinErrores(errores, "H14");
    await ctx.close();
    if (!Number.isFinite(r1) || r1 <= r0) throw new Error(`reloj ${r0} → ${r1}`);
    return `visibilidad informada: ${vis}; reloj avanzó ${Math.round((r1 - r0) / 60)} min simulados; tarjeta «${eta.replace(/\n/g, " ")}»`;
  });

  await caso("H15 contenido: volcado de TODAS las pantallas visibles (inglés, basura, rótulo DEMO/SIMULACIÓN)", async () => {
    const volcado = [];
    const problemas = [];
    const INGLES = /\b(Close|Loading|Submit|Cancel|Error|Zoom in|Zoom out|Next|Previous|Back|Search|Toggle|Menu|Open|Settings|Save|Delete|Edit|Page|of|the|and|Untitled|Not found)\b/;
    for (const [ancho, alto, movil] of [[1366, 768, false], [390, 844, true]]) {
      const { ctx, p, errores } = await nuevo(nav, { ancho, alto, movil });
      for (const r of VISIBLES) {
        await p.goto(BASE + r, { waitUntil: "networkidle" });
        await titulo(p);
        await espera(r.includes("burra") ? 1500 : 300);
        const t = await p.locator("body").innerText();
        const etiquetas = await p.evaluate(() => [...document.querySelectorAll("[aria-label],[title],[placeholder],img[alt]")].map((e) => e.getAttribute("aria-label") || e.getAttribute("title") || e.getAttribute("placeholder") || e.getAttribute("alt")).filter(Boolean));
        volcado.push(`===== ${ancho} ${r}\n${t}\n--- etiquetas: ${[...new Set(etiquetas)].join(" | ")}`);
        const m = t.match(/\b(undefined|NaN|null)\b|\[object Object\]/);
        if (m) problemas.push(`${r}: «${m[0]}»`);
        for (const e of [t, ...etiquetas]) {
          const i = e.match(INGLES);
          if (i && !/Leaflet|OpenStreetMap/.test(i[0])) problemas.push(`${ancho} ${r}: inglés «${i[0]}» en «${e.slice(0, 60).replace(/\n/g, " ")}»`);
        }
        if (r !== "/" && r !== "/comedor/" && r !== "/burra/" && !/DEMO|SIMULACIÓN|Prototipos de demostración/.test(t)) problemas.push(`${r}: sin rótulo DEMO/SIMULACIÓN`);
      }
      await ctx.close();
      if (errores.length) problemas.push("consola: " + errores.join(" | ").slice(0, 200));
    }
    fs.writeFileSync(path.join(CAPTURAS, "textos_todas_las_pantallas.txt"), volcado.join("\n\n"));
    const unicos = [...new Set(problemas)];
    if (unicos.length) throw new Error(unicos.join(" ; ").slice(0, 600));
    return `${volcado.length} volcados en ${path.join(CAPTURAS, "textos_todas_las_pantallas.txt")}`;
  });

  await nav.close();
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos · PASA ${resultados.length - f} · FALLA ${f}`);
  process.exit(f ? 1 : 0);
})();
