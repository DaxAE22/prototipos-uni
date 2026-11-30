// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Batería O (O1-B): observaciones de interfaz del revisor, letras A a E.
//   A ventana de la unidad sobre el mapa · B barra en «Próximos paraderos» · C varios horarios
//   D campana de avisos arriba a la derecha · E ruta cancelada en rojo.
// Uso: BASE=http://127.0.0.1:4991 node o.cjs [canal]
const fs = require("fs");
const path = require("path");
const { chromium, CAPS, SALIDA } = require("./pw.cjs");

const BASE = process.env.BASE || "http://127.0.0.1:4991";
const CANAL = process.argv[2] || process.env.CANAL || "msedge";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const anotar = (caso, ok, d = "") => { resultados.push({ caso, ok, d }); console.log(`${ok ? "PASA " : "FALLA"} | ${caso}${d ? " | " + d : ""}`); };

function vigilar(pagina, errores) {
  pagina.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const donde = m.location()?.url || "";
    if (/openstreetmap/.test(donde + m.text())) return;
    errores.push(`[${m.type()}] ${m.text()} @ ${donde}`);
  });
  pagina.on("pageerror", (e) => errores.push(`[pageerror] ${e.message}`));
}
async function abrir({ ancho = 1366, alto = 768, movil = false, escala = 1, contar = false } = {}) {
  const navegador = await chromium.launch({ channel: CANAL, headless: true });
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, deviceScaleFactor: escala, locale: "es-PE" });
  if (contar) {
    // Cuenta oyentes «keydown» del documento y cuadros de animación pedidos (para detectar huérfanos).
    await contexto.addInitScript(() => {
      let teclado = 0; let cuadros = 0;
      const add = Document.prototype.addEventListener, rem = Document.prototype.removeEventListener;
      Document.prototype.addEventListener = function (t, ...a) { if (t === "keydown") teclado++; return add.call(this, t, ...a); };
      Document.prototype.removeEventListener = function (t, ...a) { if (t === "keydown") teclado--; return rem.call(this, t, ...a); };
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (fn) => { cuadros++; return raf(fn); };
      window.__oyentesTeclado = () => teclado;
      window.__cuadros = () => cuadros;
    });
  }
  const errores = [];
  const pagina = await contexto.newPage();
  vigilar(pagina, errores);
  return { navegador, contexto, pagina, errores };
}
async function ir(pagina, ruta) { await pagina.goto(BASE + ruta, { waitUntil: "domcontentloaded" }); await pagina.waitForSelector("main", { timeout: 15000 }); await espera(1400); }
async function clicRol(pagina, rol) {
  await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: rol }).click();
  await pagina.waitForURL(new RegExp(rol === "Transporte" ? "/burra/admin/" : `/burra/${rol.toLowerCase()}/`));
  await espera(900);
}
async function elegir(p, idTrigger, opcion) {
  await p.locator(`#${idTrigger}`).click(); await espera(250);
  await p.getByRole("option", { name: opcion }).click(); await espera(400);
}
const ventanas = (p) => p.locator("[data-ventana-bus]").count();
const marcador = (p, n) => p.locator(`.burra-marcador-bus[aria-label*='Unidad ${n},']`);
/** Clic en la unidad como lo haría el usuario: si quedó fuera del encuadre, antes «Ver ruta completa». */
async function clicUnidad(p, n) {
  const fuera = await p.evaluate((num) => {
    const m = document.querySelector(".burra-mapa"); const el = [...document.querySelectorAll(".burra-marcador-bus")].find((e) => e.getAttribute("aria-label").startsWith(`Unidad ${num},`));
    if (!m || !el) return true;
    const a = m.getBoundingClientRect(), b = el.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
    return x < a.left + 50 || x > a.right - 10 || y < a.top + 90 || y > a.bottom - 25;
  }, n);
  if (fuera && (await p.getByRole("button", { name: "Ver ruta completa" }).count())) { await p.getByRole("button", { name: "Ver ruta completa" }).click(); await espera(900); }
  await marcador(p, n).click({ force: true });
}
/** Cajas de la ventana, el mapa, «Acercar/Alejar» y la etiqueta de la unidad elegida. */
async function geometria(p) {
  return p.evaluate(() => {
    const v = document.querySelector("[data-ventana-bus]");
    if (!v) return null;
    const caja = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
    const mapa = v.closest(".burra-mapa");
    const id = v.getAttribute("data-ventana-bus");
    const et = mapa.querySelector(`.burra-marcador-bus[data-bus-id="${id}"] .burra-bus-etiqueta`);
    return { v: caja(v), mapa: caja(mapa), zoom: caja(mapa.querySelector(".leaflet-control-zoom")), et: caja(et), visible: getComputedStyle(v).visibility };
  });
}
const solapa = (a, b) => !!a && !!b && Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0;
/** Aire entre la ventana y la etiqueta de la unidad (0 si se tocan o se solapan). */
const aire = (a, b) => Math.hypot(Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w)), Math.max(0, b.y - (a.y + a.h), a.y - (b.y + b.h)));
const dentro = (a, m) => a.x >= m.x - 0.5 && a.y >= m.y - 0.5 && a.x + a.w <= m.x + m.w + 0.5 && a.y + a.h <= m.y + m.h + 0.5;
async function caso(nombre, fn) {
  if (process.env.SOLO && !nombre.startsWith(process.env.SOLO)) return;
  try { const [ok, d] = await fn(); anotar(`O ${nombre}`, ok, d); }
  catch (e) { anotar(`O ${nombre}`, false, `excepción: ${e.message.split("\n")[0]}`); }
}

const VISTAS = [["390x844", { ancho: 390, alto: 844, movil: true, escala: 2 }], ["1280x720", { ancho: 1280, alto: 720 }], ["1366x768", { ancho: 1366, alto: 768 }]];

(async () => {
  // O1 (A) Ventana sobre la unidad: contenido, una sola, dentro del mapa, sin tapar el zoom ni la unidad,
  // y sigue a la unidad mientras se mueve (muestreo de 8 s en «Rápido»). Nada del detalle debajo del mapa.
  for (const [etq, vista, rol] of [...VISTAS.map((v) => [...v, "estudiante"]), ["390x844", VISTAS[0][1], "admin"]]) {
    await caso(`A1 ventana sobre la unidad en el mapa ${rol === "admin" ? "de Transporte" : "del estudiante"} (${etq})`, async () => {
      const { navegador, pagina, errores } = await abrir(vista);
      await ir(pagina, `/burra/${rol}/?reiniciar=1`);
      await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(300);
      await clicUnidad(pagina, "03"); await espera(700);
      const n = await ventanas(pagina);
      const t = await pagina.locator("[data-ventana-bus]").innerText();
      const contenido = /Unidad 03/.test(t) && /En ruta/.test(t) && /San Juan de Lurigancho · Hacia la UNI/.test(t) && /Próximo paradero/.test(t) && /Tiempo estimado/.test(t) && /(Llega en \d+ min|Llegando)/.test(t);
      const debajo = await pagina.locator("[aria-label^='Detalle de Unidad']").count();
      await pagina.getByRole("button", { name: "Rápido" }).first().click();
      let ok = true; const malos = []; let movio = 0; let prev = null; let saltos = 0; let lado = null; let minAire = Infinity;
      for (let i = 0; i < 40; i++) {
        await espera(200);
        const g = await geometria(pagina);
        if (!g) { ok = false; malos.push(`muestra${i}:sin ventana`); break; }
        if (g.visible !== "visible") continue; // la unidad salió del encuadre: la ventana se oculta
        const fallos = [];
        if (!dentro(g.v, g.mapa)) fallos.push("fuera del mapa");
        if (solapa(g.v, g.zoom)) fallos.push("tapa Acercar/Alejar");
        if (solapa(g.v, g.et)) fallos.push("tapa la unidad");
        const a = aire(g.v, g.et);
        if (a < 2) fallos.push(`pegada a la unidad (${a.toFixed(1)} px)`);
        if (a < minAire) {
          // Captura del momento en que la ventana queda más cerca de la unidad (para revisarla a ojo).
          minAire = a;
          await pagina.screenshot({ path: path.join(CAPS, `O_A1_mas_cerca_${rol}_${etq}_${CANAL}.png`) });
        }
        // pegada a la unidad: el borde más cercano a menos de 40 px de la etiqueta
        const dist = Math.max(0, g.et.y - (g.v.y + g.v.h), g.v.y - (g.et.y + g.et.h));
        if (dist > 40) fallos.push(`lejos de la unidad (${Math.round(dist)} px)`);
        const r = (b) => `${Math.round(b.x - g.mapa.x)},${Math.round(b.y - g.mapa.y)},${Math.round(b.w)}x${Math.round(b.h)}`;
        if (fallos.length) { ok = false; malos.push(`muestra${i}:${fallos.join(",")} ventana=${r(g.v)} unidad=${r(g.et)} mapa=${Math.round(g.mapa.w)}x${Math.round(g.mapa.h)}`); }
        const l = g.v.y + g.v.h <= g.et.y + 1 ? "arriba" : "abajo";
        if (lado && l !== lado) saltos++;
        lado = l;
        if (prev) movio += Math.hypot(g.et.x - prev.x, g.et.y - prev.y);
        prev = g.et;
      }
      await pagina.getByRole("button", { name: "Normal" }).first().click();
      await pagina.screenshot({ path: path.join(CAPS, `O_A1_${rol}_${etq}_${CANAL}.png`) });
      await navegador.close();
      return [ok && n === 1 && contenido && debajo === 0 && movio > 5 && saltos <= 2 && errores.length === 0,
        `aireMinimo=${minAire.toFixed(1)}px ventanas=${n} contenido=${contenido} detalleDebajoDelMapa=${debajo} recorridoUnidad=${Math.round(movio)}px cambiosArribaAbajo=${saltos} ${malos.slice(0, 4).join(" ")} ${errores.join(" || ")}`];
    });
  }

  // O2 (A) Cierre: botón, Escape (foco vuelve a la unidad), otra unidad (sigue una sola), paradero,
  // fondo del mapa, cambio de ruta, cambio de pestaña y «Reiniciar demo». Teclado: Enter y Espacio abren
  // con el foco dentro, sin desplazar la página.
  await caso("A2 se cierra con su botón, Escape y al elegir otra cosa; una sola a la vez", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const d = []; let ok = true;
    const abrirU = async (n = "03") => { await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await clicUnidad(pagina, n); await espera(500); };
    const paso = async (nombre, accion, esperado = 0) => { await abrirU(); const a = await ventanas(pagina); await accion(); await espera(600); const b = await ventanas(pagina); const bien = a === 1 && b === esperado; ok = ok && bien; d.push(`${nombre}:${a}→${b}`); };
    await paso("botón", () => pagina.getByRole("button", { name: "Cerrar ventana de Unidad 03" }).click());
    // Teclado: Enter abre con el foco en la ventana; Escape cierra y devuelve el foco a la unidad.
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(200);
    const y0 = await pagina.evaluate(() => window.scrollY);
    await marcador(pagina, "03").focus(); await pagina.keyboard.press("Enter"); await espera(500);
    const focoDentro = await pagina.evaluate(() => !!document.activeElement?.closest("[data-ventana-bus]"));
    await pagina.keyboard.press("Escape"); await espera(400);
    const focoVuelve = await pagina.evaluate(() => document.activeElement?.getAttribute("data-bus-id"));
    const y1 = await pagina.evaluate(() => window.scrollY);
    const tecladoOk = focoDentro && focoVuelve === "u03" && (await ventanas(pagina)) === 0 && y0 === y1;
    ok = ok && tecladoOk; d.push(`Enter→foco dentro=${focoDentro} Escape→foco en ${focoVuelve} scroll ${y0}→${y1}`);
    await marcador(pagina, "03").focus(); await pagina.keyboard.press(" "); await espera(500);
    const espacio = (await ventanas(pagina)) === 1 && (await pagina.evaluate(() => window.scrollY)) === y1;
    ok = ok && espacio; d.push(`Espacio abre=${espacio}`);
    // Otra unidad: sigue habiendo una sola, ahora de la otra.
    await clicUnidad(pagina, "04"); await espera(500);
    const otra = (await ventanas(pagina)) === 1 && (await pagina.locator("[data-ventana-bus]").getAttribute("data-ventana-bus")) === "u04";
    ok = ok && otra; d.push(`otra unidad: una sola de U04=${otra}`);
    await pagina.keyboard.press("Escape"); await espera(300);
    await paso("Escape (clic)", () => pagina.keyboard.press("Escape"));
    // Un paradero visible que la ventana no tape, y un punto del fondo libre de ventana, unidades y controles.
    const puntoLibre = (selector) => pagina.evaluate((sel) => {
      const m = document.querySelector(".burra-mapa").getBoundingClientRect();
      const tapan = [...document.querySelectorAll("[data-ventana-bus], .burra-marcador-bus, .burra-marcador-paradero, .leaflet-control, [data-mapa-reservado], .leaflet-tooltip")].map((e) => e.getBoundingClientRect());
      const libre = (x, y) => x > m.left + 8 && x < m.right - 8 && y > m.top + 8 && y < m.bottom - 8 && !tapan.some((r) => x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4);
      if (sel) {
        const v = document.querySelector("[data-ventana-bus]").getBoundingClientRect();
        for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x > m.left + 8 && x < m.right - 8 && y > m.top + 8 && y < m.bottom - 8 && !(x >= v.left && x <= v.right && y >= v.top && y <= v.bottom) && !e.querySelector(".burra-paradero-circulo") && e.contains(document.elementFromPoint(x, y))) return { x, y }; }
        return null;
      }
      for (let y = m.bottom - 30; y > m.top + 30; y -= 15) for (let x = m.left + 30; x < m.right - 30; x += 15) if (libre(x, y)) return { x, y };
      return null;
    }, selector);
    await paso("paradero", async () => { const pt = await puntoLibre(".burra-marcador-paradero"); await pagina.mouse.click(pt.x, pt.y); });
    await paso("fondo del mapa", async () => { const pt = await puntoLibre(null); await pagina.mouse.click(pt.x, pt.y); });
    await paso("cambio de ruta", async () => { await pagina.getByRole("button", { name: /Carabayllo/ }).click(); });
    await pagina.getByRole("button", { name: /San Juan de Lurigancho/ }).click(); await espera(800);
    await paso("pestaña Horarios", async () => { await pagina.getByRole("tab", { name: /Horarios/ }).click(); });
    await pagina.getByRole("tab", { name: /Mapa/ }).click(); await espera(800);
    const volver = await ventanas(pagina); ok = ok && volver === 0; d.push(`al volver al mapa=${volver}`);
    await paso("Reiniciar demo", async () => { await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); });
    await navegador.close();
    return [ok && errores.length === 0, d.join(" | ") + " " + errores.join(" || ")];
  });

  // O2b (A) Si el centro de la unidad sale del encuadre (se arrastra el mapa), la ventana se oculta;
  // al volver la unidad al encuadre, reaparece junto a ella.
  await caso("A5 la ventana se oculta si la unidad sale del encuadre y vuelve con ella", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    await pagina.getByRole("button", { name: "Pausar" }).first().click(); await espera(300);
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(300);
    await clicUnidad(pagina, "03"); await espera(500);
    const vis = () => pagina.locator("[data-ventana-bus]").evaluate((v) => getComputedStyle(v).visibility);
    const v0 = await vis();
    const centroDentro = () => pagina.evaluate(() => {
      const m = document.querySelector(".burra-mapa").getBoundingClientRect(); const e = document.querySelector(".burra-marcador-bus[data-bus-id='u03'] .burra-bus-etiqueta").getBoundingClientRect();
      const x = e.left + e.width / 2, y = e.top + e.height / 2; return x >= m.left && x <= m.right && y >= m.top && y <= m.bottom;
    });
    const arrastrar = async (dx, dy) => {
      const m = await pagina.locator(".burra-mapa").boundingBox();
      // Se arrastra desde un punto del fondo libre (esquina inferior izquierda, sobre el mapa).
      const x0 = m.x + 60, y0 = m.y + m.height - 60;
      await pagina.mouse.move(x0, y0); await pagina.mouse.down();
      for (let i = 1; i <= 10; i++) await pagina.mouse.move(x0 + (dx * i) / 10, y0 + (dy * i) / 10);
      await pagina.mouse.up(); await espera(500);
    };
    await arrastrar(300, 0); await arrastrar(0, -200);
    const dentro1 = await centroDentro(); const v1 = await vis(); const n1 = await ventanas(pagina);
    await pagina.screenshot({ path: path.join(CAPS, `O_A5_fuera_${CANAL}.png`) });
    // De vuelta con «Ver ruta completa» (encuadra toda la ruta, con la unidad dentro).
    await pagina.getByRole("button", { name: "Ver ruta completa" }).click(); await espera(1200);
    const dentro2 = await centroDentro(); const v2 = await vis();
    const g = await geometria(pagina);
    await pagina.getByRole("button", { name: "Reproducir" }).first().click().catch(() => {});
    await navegador.close();
    return [v0 === "visible" && !dentro1 && v1 === "hidden" && n1 === 1 && dentro2 && v2 === "visible" && !solapa(g.v, g.et) && errores.length === 0,
      `abierta=${v0} | unidad fuera (centro dentro=${dentro1}) ventana=${v1} sigueMontada=${n1} | unidad de vuelta (centro dentro=${dentro2}) ventana=${v2} tapaUnidad=${solapa(g.v, g.et)} ${errores.join(" || ")}`];
  });

  // O1-B2 (auditoría, IMPORTANTE 1): elegir otro paradero en «Tu paradero» (Estudiante) o filtrar otra
  // ruta (Transporte) también es «elegir otra cosa»: la ventana se desmonta (no queda oculta pidiendo cuadros).
  await caso("A6 «Tu paradero» y «Filtrar por ruta» cierran la ventana", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded();
    await clicUnidad(pagina, "03"); await espera(500);
    const a0 = await ventanas(pagina);
    await elegir(pagina, "selector-paradero-estudiante", /Bayóvar/); await espera(600);
    const a1 = await ventanas(pagina);
    await ir(pagina, "/burra/admin/?reiniciar=1");
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded();
    await clicUnidad(pagina, "03"); await espera(500);
    const b0 = await ventanas(pagina);
    await elegir(pagina, "filtro-ruta-flota", /^Carabayllo/); await espera(600);
    const b1 = await ventanas(pagina);
    await navegador.close();
    return [a0 === 1 && a1 === 0 && b0 === 1 && b1 === 0 && errores.length === 0,
      `Estudiante «Tu paradero»: ventanas ${a0}→${a1} | Transporte «Filtrar por ruta»: ventanas ${b0}→${b1} ${errores.join(" || ")}`];
  });

  // O3 (A) Sin huérfanos: 15 aperturas y cierres (y un cambio de ruta y un reinicio con la ventana
  // abierta) no dejan ventanas, oyentes de teclado ni cuadros de animación vivos.
  await caso("A3 sin ventanas, oyentes ni cuadros de animación huérfanos", async () => {
    const { navegador, pagina, errores } = await abrir({ contar: true });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(500);
    const base = await pagina.evaluate(() => window.__oyentesTeclado());
    for (let i = 0; i < 15; i++) {
      await clicUnidad(pagina, i % 2 ? "04" : "03"); await espera(150);
      if (i % 3 === 0) await pagina.keyboard.press("Escape");
      else if (i % 3 === 1) await pagina.locator("[data-ventana-bus] button").first().click();
      else { const m = await pagina.locator(".burra-mapa").boundingBox(); await pagina.mouse.click(m.x + 20, m.y + m.height - 40); }
      await espera(150);
    }
    await clicUnidad(pagina, "03"); await espera(200);
    await pagina.getByRole("button", { name: /Carabayllo/ }).click(); await espera(500);
    await pagina.getByRole("button", { name: /San Juan de Lurigancho/ }).click(); await espera(600);
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded();
    await clicUnidad(pagina, "03"); await espera(200);
    await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1200);
    const quedan = await ventanas(pagina);
    const oyentes = await pagina.evaluate(() => window.__oyentesTeclado());
    const c0 = await pagina.evaluate(() => window.__cuadros()); await espera(2000); const c1 = await pagina.evaluate(() => window.__cuadros());
    // Con la ventana abierta se piden ~60 cuadros por segundo; cerrada, ninguno de la ventana.
    await clicUnidad(pagina, "03"); await espera(300);
    const a0 = await pagina.evaluate(() => window.__cuadros()); await espera(1000); const a1 = await pagina.evaluate(() => window.__cuadros());
    await navegador.close();
    return [quedan === 0 && oyentes === base && c1 - c0 < 10 && a1 - a0 > 20 && errores.length === 0,
      `ventanasTrasReinicio=${quedan} oyentesTeclado ${base}→${oyentes} cuadros2sCerrada=${c1 - c0} cuadros1sAbierta=${a1 - a0} ${errores.join(" || ")}`];
  });

  // O4 (A) Transporte: la ventana se actualiza en vivo con la avería; «Gestionar incidencia» y la unidad
  // objetivo de las simulaciones siguen a un clic con la ventana abierta; Espacio no desplaza la página.
  await caso("A4 Transporte: contenido en vivo y acciones a un clic con la ventana abierta", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
    await ir(pagina, "/burra/admin/?reiniciar=1");
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(300);
    await clicUnidad(pagina, "03"); await espera(600);
    const antes = await pagina.locator("[data-ventana-bus]").innerText();
    await pagina.getByRole("button", { name: "Simular avería unidad 03" }).click(); await espera(1200);
    const despues = await pagina.locator("[data-ventana-bus]").innerText();
    const vivo = /En ruta/.test(antes) && /Averiada/.test(despues) && /sin tiempo estimado/.test(despues) && (await ventanas(pagina)) === 1;
    await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click(); await espera(500);
    const dialogo = await pagina.getByRole("dialog").filter({ hasText: /En revisión/ }).count();
    await pagina.keyboard.press("Escape"); await espera(500);
    await elegir(pagina, "sim-bus-objetivo", /Unidad 05/);
    const objetivo = /Unidad 05/.test(await pagina.locator("#sim-bus-objetivo").innerText());
    // Espacio sobre otra unidad en Transporte: abre su ventana sin desplazar la página.
    await pagina.evaluate(() => window.scrollTo(0, 0)); await marcador(pagina, "05").focus();
    const y0 = await pagina.evaluate(() => window.scrollY); await pagina.keyboard.press(" "); await espera(600);
    const y1 = await pagina.evaluate(() => window.scrollY);
    const de05 = (await pagina.locator("[data-ventana-bus]").getAttribute("data-ventana-bus")) === "u05";
    await pagina.screenshot({ path: path.join(CAPS, `O_A4_${CANAL}.png`) });
    await navegador.close();
    return [vivo && dialogo === 1 && objetivo && y0 === y1 && de05 && errores.length === 0,
      `enVivo=${vivo} gestionarAbre=${dialogo} unidadObjetivo05=${objetivo} espacio scroll ${y0}→${y1} ventanaU05=${de05} ${errores.join(" || ")}`];
  });

  // O5 (B) «Próximos paraderos»: alto fijo con barra, enfocable, el paradero elegido a la vista.
  await caso("B1 próximos paraderos con alto máximo y barra de desplazamiento", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const r = await pagina.evaluate(() => {
      const l = document.querySelector("[data-lista-proximos-paraderos]");
      if (!l) return null;
      const lr = l.getBoundingClientRect(); const f = l.querySelector("[data-paradero-elegido='true']")?.getBoundingClientRect();
      return { sh: l.scrollHeight, ch: l.clientHeight, foco: l.tabIndex, visible: !!f && f.top >= lr.top - 1 && f.bottom <= lr.bottom + 1, filas: l.querySelectorAll("li").length };
    });
    const y0 = await pagina.evaluate(() => window.scrollY);
    await pagina.locator("[data-lista-proximos-paraderos]").hover(); await pagina.mouse.wheel(0, 120); await espera(300);
    const st = await pagina.locator("[data-lista-proximos-paraderos]").evaluate((l) => l.scrollTop);
    await navegador.close();
    return [!!r && r.sh > r.ch && r.ch <= 230 && r.foco === 0 && r.visible && r.filas === 8 && errores.length === 0,
      `filas=${r?.filas} altoVisible=${r?.ch} altoTotal=${r?.sh} tabIndex=${r?.foco} elegidoALaVista=${r?.visible} scrollTopTrasRueda=${st} scrollPagina0=${y0} ${errores.join(" || ")}`];
  });

  // O6 (C) Horarios: varias salidas por ruta y sentido, rotuladas como referenciales.
  await caso("C1 horarios con varias salidas por ruta y sentido, referenciales", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const d = []; let ok = true;
    for (const ruta of ["Carabayllo", "Villa El Salvador", "San Juan de Lurigancho", "Puente Piedra"]) {
      await pagina.getByRole("button", { name: new RegExp(ruta) }).first().click(); await espera(400);
      await pagina.getByRole("tab", { name: /Horarios/ }).click(); await espera(300);
      const ida = await pagina.locator("[data-horarios-sentido='HACIA_UNI'] li").count();
      const vuelta = await pagina.locator("[data-horarios-sentido='RETORNO'] li").count();
      const t = await pagina.locator("[data-horarios-sentido]").first().locator("..").innerText();
      const rotulo = /Horarios referenciales/.test(t) && (t.match(/Referencial/g) || []).length >= 5 && /Confirmada/.test(t);
      const bien = ida >= 3 && vuelta >= 2 && rotulo; ok = ok && bien;
      d.push(`${ruta}: ida=${ida} retorno=${vuelta} rotulos=${rotulo}`);
      await pagina.getByRole("tab", { name: /Mapa/ }).click(); await espera(300);
    }
    await navegador.close();
    return [ok && errores.length === 0, d.join(" | ") + " " + errores.join(" || ")];
  });

  // O7 (D) Campana: contador 1 → 2 tras la avería; la notificación queda arriba hasta atenderla, no tapa
  // la cabecera ni el mapa; la campana abre la lista y la da por atendida.
  for (const [etq, vista] of [VISTAS[0], VISTAS[2]]) {
    await caso(`D1 campana de avisos y notificación persistente (${etq})`, async () => {
      const { navegador, pagina, errores } = await abrir(vista);
      await ir(pagina, "/burra/estudiante/?reiniciar=1");
      const campana = pagina.locator("[data-contador-avisos]");
      const c0 = await campana.getAttribute("data-contador-avisos");
      await clicRol(pagina, "Conductor");
      await pagina.getByRole("button", { name: "Reportar falla" }).click();
      await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click(); await espera(500);
      await clicRol(pagina, "Estudiante"); await espera(600);
      const c1 = await campana.getAttribute("data-contador-avisos");
      const nombre = await campana.getAttribute("aria-label");
      const nota = pagina.locator("[data-aviso-nuevo]");
      const n1 = await nota.count();
      const texto = n1 ? await nota.first().innerText() : "";
      await espera(8000); // un aviso efímero ya se habría ido
      const n2 = await nota.count();
      await pagina.getByRole("tab", { name: /Horarios/ }).click(); await espera(300);
      await pagina.getByRole("tab", { name: /Mapa/ }).click(); await espera(600);
      const n3 = await nota.count();
      const g = await pagina.evaluate(() => {
        const caja = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
        const n = document.querySelector("[data-aviso-nuevo]"), h = document.querySelector("main header"), m = document.querySelector(".burra-mapa"), c = document.querySelector("[data-contador-avisos]");
        const sol = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
        const cc = caja(c), cont = caja(c.closest("main header").parentElement);
        return { tapaCabecera: sol(caja(n), caja(h)), tapaMapa: m ? sol(caja(n), caja(m)) : false, campanaArribaDerecha: cc.y - cont.y < 60 && cont.x + cont.w - (cc.x + cc.w) < 40 };
      });
      await pagina.screenshot({ path: path.join(CAPS, `O_D1_${etq}_${CANAL}.png`) });
      await campana.click(); await espera(500);
      const enAvisos = (await pagina.getByRole("tab", { name: /Avisos/ }).getAttribute("aria-selected")) === "true";
      const n4 = await nota.count();
      const lista = /Falla en Unidad 03/.test(await pagina.locator("main").innerText());
      await navegador.close();
      const ok = c0 === "1" && c1 === "2" && /Avisos de la ruta: 2/.test(nombre) && n1 === 1 && /Aviso recibido \(simulación\)/.test(texto) && /Falla en Unidad 03/.test(texto)
        && n2 === 1 && n3 === 1 && !g.tapaCabecera && !g.tapaMapa && g.campanaArribaDerecha && enAvisos && n4 === 0 && lista && errores.length === 0;
      return [ok, `contador ${c0}→${c1} nombre="${nombre}" notificacion=${n1} trasEspera=${n2} trasPestañas=${n3} tapaCabecera=${g.tapaCabecera} tapaMapa=${g.tapaMapa} campanaArribaDerecha=${g.campanaArribaDerecha} campanaAbreAvisos=${enAvisos} notificacionTrasAbrir=${n4} ${errores.join(" || ")}`];
    });
  }

  await caso("D2 cerrar la notificación con su botón", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/admin/?reiniciar=1");
    await clicRol(pagina, "Estudiante");
    await clicRol(pagina, "Transporte");
    await pagina.getByLabel("Título del aviso").fill("Salida adicional (prueba O1-B)");
    await pagina.getByLabel("Mensaje").fill("Aviso de prueba marcado para la batería O1-B.");
    await pagina.getByRole("button", { name: "Publicar aviso" }).click(); await espera(600);
    await clicRol(pagina, "Estudiante"); await espera(500);
    const n1 = await pagina.locator("[data-aviso-nuevo]").count();
    await pagina.getByRole("button", { name: "Cerrar aviso: Salida adicional (prueba O1-B)" }).click(); await espera(300);
    const n2 = await pagina.locator("[data-aviso-nuevo]").count();
    const c = await pagina.locator("[data-contador-avisos]").getAttribute("data-contador-avisos");
    await navegador.close();
    return [n1 === 1 && n2 === 0 && c === "2" && errores.length === 0, `notificacion ${n1}→${n2} contadorSigue=${c} ${errores.join(" || ")}`];
  });

  // O1-B2 (auditoría, IMPORTANTE 2): los avisos pendientes se resuelven contra la ruta visible: la falla
  // de SJL no se arrastra a Carabayllo, y un aviso nuevo de Carabayllo se anuncia al cambiar a esa ruta.
  await caso("D3 avisos pendientes por ruta", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const nota = pagina.locator("[data-aviso-nuevo]");
    const campana = pagina.locator("[data-contador-avisos]");
    await clicRol(pagina, "Conductor");
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click(); await espera(500);
    await clicRol(pagina, "Transporte");
    await elegir(pagina, "sim-ruta-objetivo", /Carabayllo/);
    await pagina.getByRole("button", { name: /Simular cancelación/ }).click(); await espera(800);
    await clicRol(pagina, "Estudiante"); await espera(600);
    const enSjl = await nota.allInnerTexts();
    await pagina.getByRole("button", { name: /^Carabayllo/ }).click(); await espera(800);
    const enCar = await nota.allInnerTexts();
    const nombreCar = await campana.getAttribute("aria-label");
    await campana.click(); await espera(500);
    const listaCar = await pagina.locator("main").innerText();
    await pagina.getByRole("tab", { name: /Mapa/ }).click(); await espera(400);
    const trasAbrir = await nota.count();
    await pagina.getByRole("button", { name: /^San Juan de Lurigancho/ }).click(); await espera(800);
    const deVuelta = await nota.allInnerTexts();
    await navegador.close();
    const sjlOk = enSjl.length === 1 && /Falla en Unidad 03/.test(enSjl[0]);
    const carOk = enCar.length === 1 && !/Falla en Unidad 03/.test(enCar[0]) && /Carabayllo/.test(enCar[0] + listaCar);
    const ok = sjlOk && carOk && trasAbrir === 0 && deVuelta.length === 1 && /Falla en Unidad 03/.test(deVuelta[0]) && errores.length === 0;
    const corto = (a) => JSON.stringify(a.map((t) => t.replace(/\s+/g, " ").slice(0, 70)));
    return [ok, `SJL=${corto(enSjl)} | Carabayllo=${corto(enCar)} campana="${nombreCar}" trasAbrirLista=${trasAbrir} | de vuelta en SJL=${corto(deVuelta)} ${errores.join(" || ")}`];
  });

  // O8 (E) Cancelación visible: trazado rojo con «Ruta cancelada» aunque no sea la ruta filtrada o elegida,
  // confirmación en pantalla; al resolverla o reiniciar, vuelve a su color.
  await caso("E1 ruta cancelada en rojo con rótulo, y vuelve a su color al resolver y al reiniciar", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
    await ir(pagina, "/burra/admin/?reiniciar=1");
    const rojas = () => pagina.evaluate(() => [...document.querySelectorAll(".burra-mapa path.burra-ruta-cancelada")].map((p) => getComputedStyle(p).stroke));
    const rotulos = () => pagina.evaluate(() => [...document.querySelectorAll(".burra-mapa .burra-rotulo-cancelada")].map((t) => t.textContent.trim()));
    await elegir(pagina, "filtro-ruta-flota", /San Juan de Lurigancho/);
    await elegir(pagina, "sim-ruta-objetivo", /Carabayllo/);
    await pagina.getByRole("button", { name: /Simular cancelación/ }).click(); await espera(900);
    const confirma = await pagina.locator("[data-sonner-toast]").filter({ hasText: "Ruta Carabayllo marcada sin servicio" }).count();
    const r1 = await rojas(); const t1 = await rotulos();
    await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded();
    await pagina.screenshot({ path: path.join(CAPS, `O_E1_admin_${CANAL}.png`) });
    // Estudiante en SJL: Carabayllo figura cancelada en su botón y en el mapa.
    await clicRol(pagina, "Estudiante");
    const boton = await pagina.getByRole("button", { name: /Carabayllo/ }).innerText();
    const r2 = await rojas(); const t2 = await rotulos();
    await pagina.getByRole("button", { name: /Carabayllo/ }).click(); await espera(900);
    const t2b = await rotulos(); const sinServicio = /Sin servicio/.test(await pagina.locator("main").innerText());
    await pagina.screenshot({ path: path.join(CAPS, `O_E1_estudiante_${CANAL}.png`) });
    await pagina.getByRole("button", { name: /San Juan de Lurigancho/ }).click(); await espera(500);
    // Resolver la cancelación: vuelve a su color.
    await clicRol(pagina, "Transporte");
    await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click(); await espera(400);
    await pagina.getByRole("dialog").getByRole("button", { name: "Marcar como Resuelta" }).click(); await espera(900);
    const r3 = await rojas(); const t3 = await rotulos();
    // Cancelar otra vez y reiniciar: también vuelve.
    await elegir(pagina, "sim-ruta-objetivo", /Puente Piedra/);
    await pagina.getByRole("button", { name: /Simular cancelación/ }).click(); await espera(800);
    const r4 = (await rojas()).length;
    await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1200);
    const r5 = (await rojas()).length; const t5 = (await rotulos()).length;
    await navegador.close();
    const rojo = "rgb(219, 22, 67)";
    const ok = confirma >= 1 && r1.length === 1 && r1[0] === rojo && t1[0] === "Ruta cancelada · Carabayllo"
      && /Ruta cancelada/.test(boton) && r2.length === 1 && t2[0] === "Ruta cancelada · Carabayllo" && t2b[0] === "Ruta cancelada" && sinServicio
      && r3.length === 0 && t3.length === 0 && r4 === 1 && r5 === 0 && t5 === 0 && errores.length === 0;
    return [ok, `confirmacion=${confirma} admin(filtro SJL) trazos=${JSON.stringify(r1)} rotulo=${JSON.stringify(t1)} | estudiante SJL boton="${boton.replace(/\n/g, " ")}" trazos=${r2.length} rotulo=${JSON.stringify(t2)} activa=${JSON.stringify(t2b)} sinServicio=${sinServicio} | resuelta trazos=${r3.length} rotulos=${t3.length} | recancelada=${r4} trasReinicio=${r5}/${t5} ${errores.join(" || ")}`];
  });

  fs.writeFileSync(path.join(SALIDA, `resultados_O_${CANAL}.json`), JSON.stringify(resultados, null, 1));
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos · PASA ${resultados.length - f} · FALLA ${f}`);
})();
