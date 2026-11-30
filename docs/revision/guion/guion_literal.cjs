// Recorrido LITERAL del guion impreso (docs/GUION_DEMO.md), como lo haría quien presenta (V1; pantallas de V2:
// observaciones de Erick O1-C/O1-B; V3: Parte 0 · Portal, pasos P1–P4, antes del Comedor en cada vuelta).
//
//   node docs/revision/guion/guion_literal.cjs <base> [opciones]
//   p. ej.: node docs/revision/guion/guion_literal.cjs http://127.0.0.1:4970 --canal msedge --ancho 1366 --alto 768 --vueltas 3
//
// Opciones:
//   --canal msedge|chrome     navegador instalado (por defecto msedge)
//   --ancho N --alto N        ventana (por defecto 1366×768)
//   --escala F                factor de escala del dispositivo (1.25 / 1.5 imitan el zoom de Windows)
//   --vueltas N               vueltas seguidas por app, con «Reiniciar demo» entre una y otra (por defecto 3)
//   --app portal|comedor|burra|ambas (por defecto ambas = portal + comedor + burra; «comedor» también recorre el portal)
//   --ritmo rapido|presentador
//        rapido:      clics seguidos (comprueba rótulos y cifras exactas).
//        presentador: tras cada paso espera lo que tarda en decirse el texto «Qué decir» del guion
//                     (palabras / 2,3 por segundo, unas 140 por minuto) y cronometra cada app.
//   --capturas carpeta        guarda una captura por paso (opcional)
//   --con-ventana             ventana visible SOLO en la pantalla secundaria (x=-1900); por defecto sin ventana
//
// Cada paso comprueba que los rótulos citados en el guion existan tal cual y que las cifras coincidan.
// Imprime «PASA/FALLA | app vN paso X | detalle» y al final el total. Código de salida 1 si hubo FALLA.
const fs = require("fs");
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
const opt = (n, d) => { const i = args.indexOf("--" + n); return i === -1 ? d : args[i + 1]; };
const CANAL = opt("canal", "msedge");
const ANCHO = Number(opt("ancho", 1366));
const ALTO = Number(opt("alto", 768));
const ESCALA = Number(opt("escala", 1));
const VUELTAS = Number(opt("vueltas", 3));
const APP = opt("app", "ambas");
const RITMO = opt("ritmo", "rapido");
const CAPTURAS = opt("capturas", null);
const CON_VENTANA = args.includes("--con-ventana");
if (!BASE) { console.log("Uso: node guion_literal.cjs <base> [opciones]"); process.exit(1); }
if (CAPTURAS) fs.mkdirSync(CAPTURAS, { recursive: true });

// Segundos de habla por paso, leídos del propio guion (última columna de cada tabla).
function tiemposHabla() {
  const md = fs.readFileSync(path.join(__dirname, "..", "..", "GUION_DEMO.md"), "utf8");
  const [p01, p2] = md.split("## Parte 2");
  const [p0, p1] = p01.includes("## Parte 1") ? p01.split("## Parte 1") : ["", p01];
  // Pasos numerados «| 1 |» (Comedor, La Burra) o «| P1 |» (Portal).
  const leer = (t, prefijo = "") => {
    const m = {};
    for (const linea of t.split("\n")) {
      const r = linea.match(prefijo ? /^\|\s*P(\d+)\s*\|/ : /^\|\s*(\d+)\s*\|/);
      if (!r) continue;
      const cols = linea.split("|").map((c) => c.trim()).filter(Boolean);
      const habla = cols[cols.length - 1];
      m[prefijo + r[1]] = Math.round(habla.split(/\s+/).length / 2.3);
    }
    return m;
  };
  return { portal: leer(p0, "P"), comedor: leer(p1), burra: leer(p2 || "") };
}
const HABLA = tiemposHabla();

const resultados = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
function anotar(caso, ok, detalle = "") {
  resultados.push({ caso, ok, detalle });
  console.log(`${ok ? "PASA " : "FALLA"} | ${caso}${detalle ? " | " + detalle : ""}`);
}

let errores = [];
function vigilar(p) {
  p.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const t = m.text() + " " + (m.location()?.url || "");
    if (/tile\.openstreetmap|ERR_INTERNET|ERR_FAILED|net::/.test(t)) return; // teselas bloqueadas a propósito
    errores.push(`${m.type()}: ${m.text()}`);
  });
  p.on("pageerror", (e) => errores.push("pageerror: " + e.message));
}

/** Comprueba que cada texto exista visible tal cual (coincidencia exacta de un elemento). */
async function hay(p, ...textos) {
  const faltan = [];
  for (const t of textos) {
    const loc = typeof t === "string" ? p.getByText(t, { exact: true }) : p.getByText(t);
    let visible = false;
    try { await loc.first().waitFor({ state: "visible", timeout: 2500 }); visible = true; } catch { /* falta */ }
    if (!visible) faltan.push(String(t));
  }
  if (faltan.length) throw new Error("no se ve: " + faltan.join(" · "));
}
/** Primer número que sigue a una etiqueta exacta en el texto visible (las tarjetas: etiqueta, [Simulado], cifra). */
async function cifra(p, etiqueta, dentro) {
  const raiz = dentro ? p.locator(dentro).first() : p.locator("main").first();
  const lineas = (await raiz.innerText()).split("\n").map((l) => l.trim()).filter(Boolean);
  const i = lineas.findIndex((l) => l.toLowerCase() === etiqueta.toLowerCase());
  if (i === -1) throw new Error(`sin etiqueta «${etiqueta}»`);
  for (let k = i + 1; k < Math.min(i + 4, lineas.length); k++) if (/^\d[\d.,/ ]*$/.test(lineas[k])) return lineas[k];
  throw new Error(`sin cifra tras «${etiqueta}»`);
}
async function cifras(p, esperado, dentro) {
  const malas = [];
  for (const [et, v] of Object.entries(esperado)) {
    const real = await cifra(p, et, dentro);
    if (real !== String(v)) malas.push(`${et}=${real} (guion ${v})`);
  }
  if (malas.length) throw new Error(malas.join(", "));
}
async function rol(p, nombre) {
  await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: nombre, exact: true }).click();
  await p.waitForLoadState("networkidle").catch(() => {});
}
async function reiniciarDemo(p) {
  await p.getByRole("button", { name: "Reiniciar demo", exact: true }).first().click();
  // Comedor (O1-C, G): el icono pide confirmar en «Reiniciar la demo» → «Reiniciar ahora». La Burra no pide confirmación.
  const confirmar = p.getByRole("dialog").getByRole("button", { name: "Reiniciar ahora", exact: true });
  if (await confirmar.waitFor({ state: "visible", timeout: 1500 }).then(() => true, () => false)) await confirmar.click();
  await p.getByText("Demo reiniciada", { exact: true }).first().waitFor({ timeout: 4000 });
}
/** `true` si el primer elemento está más arriba que el segundo (orden en pantalla). */
async function antesQue(a, b) {
  const [ya, yb] = [await a.first().boundingBox(), await b.first().boundingBox()];
  if (!ya || !yb) throw new Error("sin caja para comparar el orden");
  return ya.y < yb.y;
}
async function sinBasura(p) {
  const t = await p.locator("body").innerText();
  const m = t.match(/\b(undefined|NaN|null)\b|\[object Object\]/);
  if (m) throw new Error("texto basura: " + m[0]);
}
async function desborde(p) {
  const d = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (d > 1) throw new Error(`desborde horizontal ${d}px`);
}

let pasosVuelta = [];
async function paso(p, app, vuelta, n, fn) {
  const nombre = `${app} v${vuelta} paso ${n}`;
  const antes = errores.length;
  try {
    const det = await fn();
    await sinBasura(p);
    await desborde(p);
    const nuevos = errores.slice(antes);
    if (nuevos.length) throw new Error("consola: " + nuevos.join(" | ").slice(0, 300));
    anotar(nombre, true, typeof det === "string" ? det : "");
  } catch (e) {
    anotar(nombre, false, String(e.message || e).split("\n")[0].slice(0, 400));
  }
  if (CAPTURAS) await p.screenshot({ path: path.join(CAPTURAS, `${app}_v${vuelta}_p${String(n).padStart(2, "0")}_${ANCHO}x${ALTO}.png`) }).catch(() => {});
  if (RITMO === "presentador" && (typeof n === "number" || /^P\d$/.test(n))) await espera((HABLA[app][n] || 5) * 1000);
}

async function guionPortal(p, v) {
  const t0 = Date.now();
  const tarjeta = (titulo) => p.locator("main ul > li > a", { hasText: titulo });
  // D2-1 (Demo2): la portada muestra solo Comedor UNI y La Burra UNI como apps independientes;
  // INTRALU y Mesa de Partes quedan ocultas y su ruta lleva a la portada.
  await paso(p, "portal", v, "P1", async () => {
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await hay(p, "Comedor UNI y La Burra UNI",
      "Dos aplicaciones independientes para los servicios universitarios; comparten el ingreso con la cuenta institucional.",
      "Sesión de demostración · cuenta institucional", /^Andrea Torres · Código UNI 20260001B$/);
    const t = await p.locator("main ul > li > a").evaluateAll((as) => as.map((a) => a.innerText.replace(/\s+/g, " ")));
    const esperado = [
      ["Comedor UNI", "Demostración navegable", "Abrir demo"],
      ["La Burra UNI", "Demostración navegable", "Abrir demo"],
    ];
    if (t.length !== 2) throw new Error(`tarjetas: ${t.length} (Demo2: 2)`);
    esperado.forEach((e, i) => e.forEach((x) => { if (!t[i].includes(x)) throw new Error(`tarjeta ${i + 1} sin «${x}»`); }));
    if (await p.getByText(/INTRALU|Mesa de Partes/).count()) throw new Error("la portada aún menciona INTRALU o Mesa de Partes");
    const fin = await tarjeta("La Burra UNI").evaluate((a) => Math.round(a.getBoundingClientRect().bottom));
    if (ANCHO === 1366 && ALTO === 768 && fin > ALTO) throw new Error(`la segunda tarjeta termina en ${fin}px`);
    return `fin 2.ª tarjeta ${fin}px`;
  });
  await paso(p, "portal", v, "P2", async () => {
    await p.goto(BASE + "/integracion/intralu/", { waitUntil: "networkidle" });
    await p.waitForURL(BASE + "/", { timeout: 5000 });
    await hay(p, "Comedor UNI y La Burra UNI");
  });
  await paso(p, "portal", v, "P3", async () => {
    await p.goto(BASE + "/integracion/mesa-de-partes/", { waitUntil: "networkidle" });
    await p.waitForURL(BASE + "/", { timeout: 5000 });
    await hay(p, "Comedor UNI y La Burra UNI");
  });
  await paso(p, "portal", v, "P4", async () => {
    await p.getByRole("heading", { name: "Cómo recorrer las demos" }).scrollIntoViewIfNeeded();
    await hay(p, "Cómo recorrer las demos", "Abre cualquiera de las dos aplicaciones", "Cambia de rol desde la barra superior", "Reinicia en un clic cuando quieras");
    await p.evaluate(() => window.scrollTo(0, 0));
    await tarjeta("Comedor UNI").getByText("Abrir demo", { exact: true }).click();
    await p.waitForURL(BASE + "/comedor/estudiante/");
    await hay(p, "Almuerzo de hoy", "Andrea Torres · 20260001B");
    if ((await p.getByRole("link", { name: "Portal", exact: true }).getAttribute("href")) !== "/") throw new Error("la barra no tiene el enlace «Portal»");
  });
  return Math.round((Date.now() - t0) / 1000);
}

async function guionComedor(p, v) {
  const t0 = Date.now();
  await paso(p, "comedor", v, "preparación", async () => {
    await p.goto(BASE + "/comedor/estudiante/", { waitUntil: "networkidle" });
    await reiniciarDemo(p);
    await hay(p, "Almuerzo de hoy", "Andrea Torres · 20260001B", "60 disponibles", "Reservas abiertas");
  });
  await paso(p, "comedor", v, 1, async () => {
    await hay(p, "60 disponibles", "Atención 12:00 · Reservas 07:00 – 11:30", "Reservas abiertas", "Menú del servicio", "Sopa de munición", "Locro de zapallo con pavita al horno y arroz", "Infusión de cebada", "Fruta", "Información nutricional de muestra");
    const main = await p.locator("main").innerText();
    if (/\b12:25\b/.test(main)) throw new Error("se ve el reloj 12:25 en el estudiante (O1-C, C)");
    if (/Tengo intención de asistir/.test(main)) throw new Error("reaparece «Tengo intención de asistir» (O1-C, D)");
    if (!(await antesQue(p.getByRole("heading", { name: "Menú del servicio" }), p.getByRole("button", { name: "Reservar ración", exact: true })))) throw new Error("el menú no va antes de «Reservar ración» (O1-C, B)");
    // Opcional del guion: abrir y cerrar la información nutricional (cerrada al inicio).
    const nut = p.getByRole("button", { name: /Información nutricional de muestra/ });
    if ((await nut.getAttribute("aria-expanded")) !== "false") throw new Error("la información nutricional no empieza cerrada");
    await nut.click();
    await hay(p, "Energía", "Proteínas", "Carbohidratos", "Grasas");
    await nut.click();
    if ((await nut.getAttribute("aria-expanded")) !== "false") throw new Error("la información nutricional no se cierra");
  });
  await paso(p, "comedor", v, 2, async () => {
    await p.getByRole("button", { name: "Reservar ración", exact: true }).click();
    await hay(p, "Paso 1 de 3", "1. Elige la modalidad", "Comer en el comedor", "Para llevar", "Ambas modalidades descuentan del mismo total de raciones.");
  });
  await paso(p, "comedor", v, 3, async () => {
    if (!(await p.getByRole("radio", { name: /Comer en el comedor/ }).isChecked())) throw new Error("«Comer en el comedor» no viene marcada");
    await p.getByRole("button", { name: "Continuar al turno", exact: true }).click();
    await hay(p, "Paso 2 de 3", "2. Elige tu turno", "Lleno", "15 libres (110/125)", /^25 libres/, /^50 libres/);
    const t1 = p.getByRole("radio", { name: /12:00 – 12:30/ });
    if (!(await t1.isDisabled())) throw new Error("12:00 – 12:30 no está deshabilitado");
    if (!(await p.getByRole("radio", { name: /12:30 – 13:00/ }).isChecked())) throw new Error("12:30 – 13:00 no viene seleccionado");
  });
  await paso(p, "comedor", v, 4, async () => {
    await p.getByRole("button", { name: "Revisar resumen", exact: true }).click();
    await p.getByRole("button", { name: "Confirmar reserva", exact: true }).click();
    await hay(p, "Reserva confirmada", "Código R-000673", "Mi reserva (activa)", "Reserva R-000673", "Confirmada", "Carnet de muestra", "Andrea Torres", "Código UNI · 20260001B", "Tu carnet queda habilitado: pásalo en la puerta");
    const qr = await p.locator("main svg, main canvas").count();
    if (qr < 2) throw new Error("no se ven QR y código de barras");
  });
  await paso(p, "comedor", v, 5, async () => {
    await rol(p, "Operador");
    await hay(p, "Terminal de puerta", /Hora demo: 12:26 · Almuerzo de hoy/, "Pasa el carnet o escribe el código", "Lector activo");
    await cifras(p, { Entregadas: 120, Retenidas: 321, Disponibles: 59 });
  });
  const campo = () => p.getByLabel("Pasa el carnet o escribe el código");
  await paso(p, "comedor", v, 6, async () => {
    await campo().fill("20260001B");
    if (v % 2) await p.getByRole("button", { name: "Validar ingreso", exact: true }).click(); else await campo().press("Enter");
    await hay(p, "VÁLIDA", "R-000673", "Andrea Torres", "Carnet · 20260001B", "12:30 – 13:00", "Comer en el comedor");
    await cifras(p, { Entregadas: 121, Retenidas: 320, Disponibles: 59 });
    return v % 2 ? "con «Validar ingreso»" : "con Enter";
  });
  await paso(p, "comedor", v, 7, async () => {
    await espera(1000);
    await campo().fill("20260001B");
    await p.getByRole("button", { name: "Validar ingreso", exact: true }).click();
    await hay(p, "YA UTILIZADA", "Ración ya entregada", /Esta persona ya recibió su ración en el servicio actual/, "Código leído");
    await cifras(p, { Entregadas: 121, Retenidas: 320, Disponibles: 59 });
  });
  // El antiguo paso 8 («Excepción: llegó sin reserva») ya no existe (O1-C, F): la atención convencional está oculta.
  await paso(p, "comedor", v, 8, async () => {
    await rol(p, "Administrador");
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    if (await p.getByText("Excepción: llegó sin reserva", { exact: true }).count()) throw new Error("reaparece la excepción");
    await hay(p, "En comedor 97 · Para llevar 24", "24% servido · 88% comprometido", "Liberadas al vencer");
    await cifras(p, { Planificadas: 500, Retenidas: 320, Entregadas: 121, Disponibles: 59, Canceladas: 0, "No recogidas": 0 });
    const mod = p.locator("section", { has: p.getByRole("heading", { name: "Modalidad", exact: true }) }).first();
    const tm = (await mod.innerText()).replace(/\s+/g, " ");
    if (!/Comer en el comedor.*97/.test(tm) || !/Para llevar.*24/.test(tm)) throw new Error(`«Modalidad»: ${tm.slice(0, 160)}`);
    // «Bitácora reciente» empieza abierta (D2-2; antes O1-C H la dejaba cerrada): el intento rechazado ya se ve.
    const bit = p.getByRole("button", { name: /Bitácora reciente/ });
    if ((await bit.getAttribute("aria-expanded")) !== "true") throw new Error("«Bitácora reciente» no empieza abierta (D2-2)");
    await hay(p, /^Validación rechazada/);
    return tm.slice(0, 120);
  });
  await paso(p, "comedor", v, 9, async () => {
    await p.getByRole("button", { name: "Simular vencimiento", exact: true }).click();
    await hay(p, "Reserva R-000353 vencida: 1 ración liberada", "Aviso a estudiantes publicado automáticamente (simulado)");
    await cifras(p, { "No recogidas": 1, Retenidas: 319, Disponibles: 60 });
  });
  await paso(p, "comedor", v, 10, async () => {
    await rol(p, "Estudiante");
    await hay(p, "Raciones liberadas (simulado)", "Hay cupos liberados en almuerzo de hoy.", "Cerrar aviso");
    await rol(p, "Administrador");
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
  });
  await paso(p, "comedor", v, 11, async () => {
    await p.getByRole("button", { name: "Simular dos personas a la vez", exact: true }).click();
    await hay(p, "Resultado: dos solicitudes por la última ración", "Primera solicitud", "Confirmada", "Segunda solicitud", "Sin cupo", "Disponibles tras el cierre: 0",
      "Simulación de la regla. La garantía con miles de solicitudes reales la da el servidor de la fase contratada.");
    await cifras(p, { Disponibles: 0 });
  });
  const dur = Math.round((Date.now() - t0) / 1000);
  await paso(p, "comedor", v, "salidas de emergencia (F5, ?reiniciar=1, botón)", async () => {
    await p.reload({ waitUntil: "networkidle" });
    await cifras(p, { Disponibles: 0 });
    await p.goto(BASE + "/comedor/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await hay(p, "60 disponibles", "Andrea Torres · 20260001B");
    await rol(p, "Administrador");
  });
  await paso(p, "comedor", v, "nota (pantallas adicionales)", async () => {
    if (await p.getByRole("link", { name: "Espera y liberadas", exact: true }).count()) throw new Error("«Espera y liberadas» sigue en el menú (O1-C, L)");
    for (const [enlace, titulo] of [["Servicios y cupos", "Servicios, turnos y cupos"], ["Analítica", "Analítica ilustrativa"]]) {
      await p.getByRole("link", { name: enlace, exact: true }).first().click();
      await p.getByRole("heading", { name: titulo }).first().waitFor({ timeout: 4000 });
      await sinBasura(p);
      if (enlace === "Servicios y cupos") {
        // «Editar» abre la ventana con «Servicio a editar» (O1-C, I/J); Escape la cierra.
        await p.getByRole("button", { name: /^Editar / }).first().click();
        const d = p.getByRole("dialog");
        await d.getByText("Servicio a editar", { exact: true }).waitFor({ timeout: 3000 });
        await p.keyboard.press("Escape");
        await d.waitFor({ state: "hidden", timeout: 3000 });
      }
    }
    // La dirección de la pantalla oculta lleva al Centro de control.
    await p.goto(BASE + "/comedor/admin/espera/", { waitUntil: "networkidle" });
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor({ timeout: 4000 });
  });
  return dur;
}

async function guionBurra(p, v) {
  const t0 = Date.now();
  let etaInicial = null;
  await paso(p, "burra", v, "preparación", async () => {
    await p.goto(BASE + "/burra/estudiante/", { waitUntil: "networkidle" });
    await reiniciarDemo(p);
    await hay(p, "¿Dónde está mi Burra?", "San Juan de Lurigancho", "En servicio", /Reloj simulado · 06:4\d:\d\d/, "U03");
    const c = await p.locator("[data-contador-avisos]").first().getAttribute("data-contador-avisos");
    if (c !== "1") throw new Error(`campana de avisos en ${c} (guion: 1)`);
    const r = await p.getByText(/Reloj simulado/).first().innerText();
    return r.trim();
  });
  await paso(p, "burra", v, 1, async () => {
    await hay(p, "¿Dónde está mi Burra?", "Carabayllo", "Villa El Salvador (Ruta Sur)", "Puente Piedra", "UNI", "U03", "Mi próximo bus", "Bus en camino",
      "Unidad 03 · San Juan de Lurigancho · Hacia la UNI", "Paradero favorito", "ETA de demostración; no representa tráfico ni ubicación reales");
    await hay(p, /Los Postes/);
    etaInicial = (await p.locator('[data-testid="eta-principal"]').innerText()).replace(/\s+/g, " ").trim();
    if (!/^Llega en [67] min$/.test(etaInicial)) throw new Error(`ETA «${etaInicial}» (guion: 7 u 6 min)`);
    // Guion: a los 5 segundos, «Pausar» (el reloj corre 15x).
    await espera(5000);
    await p.getByRole("button", { name: "Pausar", exact: true }).click();
    await p.getByRole("button", { name: "Reproducir", exact: true }).waitFor({ timeout: 3000 });
    const r1 = (await p.getByText(/Reloj simulado/).first().innerText()).trim();
    await espera(3000);
    const r2 = (await p.getByText(/Reloj simulado/).first().innerText()).trim();
    if (r1 !== r2) throw new Error(`el reloj sigue tras «Pausar»: ${r1} → ${r2}`);
    const etaPausa = (await p.locator('[data-testid="eta-principal"]').innerText()).replace(/\s+/g, " ").trim();
    if (!/^Llega en [4-7] min$/.test(etaPausa)) throw new Error(`ETA al pausar «${etaPausa}»`);
    // Ventana de la unidad sobre el bus (O1-B, A): clic en «U03», contenido y cierre con su botón.
    await p.locator(".burra-marcador-bus[data-bus-id='u03']").first().click();
    const ven = p.locator("[data-ventana-bus='u03']");
    await ven.waitFor({ state: "visible", timeout: 3000 });
    const tv = (await ven.innerText()).replace(/\s+/g, " ");
    for (const t of ["Unidad 03", "En ruta", "San Juan de Lurigancho · Hacia la UNI", "Próximo paradero", "Tiempo estimado"]) if (!tv.includes(t)) throw new Error(`ventana de la U03 sin «${t}»: ${tv}`);
    if (!/Llega en \d+ min|Llegando/.test(tv)) throw new Error(`ventana sin tiempo estimado: ${tv}`);
    await p.getByRole("button", { name: "Cerrar ventana de Unidad 03", exact: true }).click();
    await ven.waitFor({ state: "detached", timeout: 3000 });
    return `${etaInicial} → pausa en ${etaPausa} · ${r2} · ventana: ${tv.slice(0, 90)}`;
  });
  await paso(p, "burra", v, 2, async () => {
    await p.getByRole("button", { name: /Villa El Salvador \(Ruta Sur\)/ }).first().click();
    // En Villa El Salvador la U06 aparece en gris; «Sin señal» va en su nombre accesible, no como texto.
    await hay(p, "U05", "U06");
    if (!(await p.getByRole("button", { name: /Unidad 06, .*Sin señal/ }).count())) throw new Error("la U06 no figura «Sin señal»");
    await p.getByRole("button", { name: /^San Juan de Lurigancho/ }).first().click();
    await hay(p, /Los Postes/, /^Unidad 03 · /);
    return (await p.locator('[data-testid="eta-principal"]').innerText()).replace(/\s+/g, " ");
  });
  await paso(p, "burra", v, 3, async () => {
    await rol(p, "Conductor");
    await hay(p, "Cabina de conductor", "Unidad 03", "Viaje en curso", "San Juan de Lurigancho", "Hacia la UNI", "Jorge Quispe");
    await p.getByRole("button", { name: "Reportar falla", exact: true }).waitFor();
  });
  await paso(p, "burra", v, 4, async () => {
    await p.getByRole("button", { name: "Reportar falla", exact: true }).click();
    await p.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click();
    await hay(p, "Averiada", "Incidencia: Abierta");
    await p.getByText("Falla reportada — Transporte fue avisado (simulación)", { exact: true }).first().waitFor();
  });
  await paso(p, "burra", v, 5, async () => {
    await rol(p, "Estudiante");
    await hay(p, "Unidad 04 · San Juan de Lurigancho · Hacia la UNI");
    const eta = (await p.locator('[data-testid="eta-principal"]').innerText()).replace(/\s+/g, " ").trim();
    const n = Number((eta.match(/(\d+) min/) || [])[1]);
    // Campana con 2 y notificación persistente bajo la cabecera (O1-B, D).
    const c = await p.locator("[data-contador-avisos]").first().getAttribute("data-contador-avisos");
    if (c !== "2") throw new Error(`campana de avisos en ${c} (guion: 2)`);
    const nota = p.locator("[data-aviso-nuevo]");
    if ((await nota.count()) !== 1) throw new Error(`notificaciones nuevas: ${await nota.count()} (guion: 1)`);
    const tn = (await nota.first().innerText()).replace(/\s+/g, " ");
    if (!/Aviso recibido \(simulación\) · 06:4\d/.test(tn) || !/Falla en Unidad 03/.test(tn) || !/Urgente/.test(tn) || !/Ver avisos/.test(tn)) throw new Error(`notificación «${tn}»`);
    if (!(n >= 17 && n <= 19)) throw new Error(`ETA de la Unidad 04 «${eta}» (guion: 17 a 19 min)`);
    if (!(await p.getByRole("button", { name: "Reproducir", exact: true }).count())) throw new Error("se perdió la pausa");
    return `${eta} · ${tn.slice(0, 70)} · ${(await p.getByText(/Reloj simulado/).first().innerText()).trim()}`;
  });
  await paso(p, "burra", v, 6, async () => {
    await p.locator("[data-contador-avisos]").first().click();
    if ((await p.getByRole("tab", { name: /Avisos/ }).getAttribute("aria-selected")) !== "true") throw new Error("la campana no abrió «Avisos»");
    if (await p.locator("[data-aviso-nuevo]").count()) throw new Error("la notificación sigue tras abrir la lista");
    await hay(p, "Urgente", "Incidencia: Abierta", "Informativo", "Servicio matutino en operación (simulación)", "Falla en Unidad 03");
  });
  await paso(p, "burra", v, 7, async () => {
    await rol(p, "Transporte");
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    await hay(p, "Indicadores simulados", "Mapa de flota");
    await cifras(p, { "Unidades en ruta": 5, "Incidencias abiertas": 1, "Averiadas / sin señal": "1 / 1", "Viajes del día": 14 });
    const marcadores = await p.locator(".burra-marcador-bus, [class*='marcador-bus']").count();
    return `marcadores de bus en el mapa: ${marcadores}`;
  });
  await paso(p, "burra", v, 8, async () => {
    await hay(p, "Bandeja de incidencias");
    const pest = (await p.getByRole("tab", { name: /Abiertas/ }).innerText()).replace(/\s+/g, " ");
    if (!/1/.test(pest)) throw new Error(`pestaña Abiertas «${pest}»`);
    await p.getByRole("button", { name: "Gestionar incidencia", exact: true }).first().click();
    const d = p.getByRole("dialog");
    await d.getByRole("heading", { name: "Gestionar incidencia" }).waitFor();
    await d.getByText(/Avería · San Juan de Lurigancho · Unidad 03/).waitFor();
    await d.getByText("Asignar bus de reemplazo", { exact: true }).waitFor();
    await d.getByRole("button", { name: "En revisión", exact: true }).waitFor();
    await d.getByRole("button", { name: "Marcar como Resuelta", exact: true }).waitFor();
  });
  await paso(p, "burra", v, 9, async () => {
    const d = p.getByRole("dialog");
    await d.getByRole("button", { name: "En revisión", exact: true }).click();
    await d.getByText("En revisión", { exact: true }).first().waitFor();
    await d.getByRole("combobox", { name: "Elegir bus de reemplazo" }).click();
    await p.getByRole("option", { name: "Unidad 09 (Minibús · San Juan de Lurigancho)", exact: true }).click();
    await d.getByRole("button", { name: "Asignar reemplazo", exact: true }).click();
    await d.getByText("Bus de reemplazo asignado: Unidad 09 (Minibús)", { exact: true }).waitFor();
    await hay(p, /Se publicó un aviso actualizado para los estudiantes/);
    await d.getByRole("button", { name: "Cerrar", exact: true }).click();
    await p.getByRole("dialog").waitFor({ state: "hidden" });
    await hay(p, "Reemplazo: Unidad 09");
  });
  await paso(p, "burra", v, 10, async () => {
    await hay(p, "Historial de sesión");
    const h = await p.locator("main").innerText();
    if (!/Conductor/.test(h) || !/Transporte/.test(h)) throw new Error("historial sin actores");
    await rol(p, "Estudiante");
    const nota = p.locator("[data-aviso-nuevo]");
    await nota.first().waitFor({ timeout: 3000 });
    const tn = (await nota.first().innerText()).replace(/\s+/g, " ");
    if (!/Reemplazo asignado: Unidad 09/.test(tn)) throw new Error(`notificación «${tn}»`);
    const c = await p.locator("[data-contador-avisos]").first().getAttribute("data-contador-avisos");
    await p.locator("[data-contador-avisos]").first().click();
    await hay(p, "Incidencia: En revisión", "Reemplazo: Unidad 09");
    return `campana ${c} · ${tn.slice(0, 80)}`;
  });
  await paso(p, "burra", v, 11, async () => {
    await rol(p, "Transporte");
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    await p.locator("#sim-ruta-objetivo").click();
    await p.getByRole("option", { name: "Carabayllo", exact: true }).click();
    await p.getByRole("button", { name: /Simular cancelación/ }).click();
    await hay(p, "Ruta Carabayllo marcada sin servicio");
    const rot = await p.evaluate(() => [...document.querySelectorAll(".burra-mapa .burra-rotulo-cancelada")].map((t) => t.textContent.trim()));
    const tra = await p.locator(".burra-mapa path.burra-ruta-cancelada").count();
    if (tra !== 1 || rot[0] !== "Ruta cancelada · Carabayllo") throw new Error(`trazos rojos ${tra}, rótulos ${JSON.stringify(rot)}`);
    await reiniciarDemo(p);
    if (await p.locator(".burra-mapa path.burra-ruta-cancelada").count()) throw new Error("la ruta sigue roja tras «Reiniciar demo»");
    return `rótulo ${rot[0]}`;
  });
  const dur = Math.round((Date.now() - t0) / 1000);
  await paso(p, "burra", v, "salidas de emergencia (F5, ?reiniciar=1, botón)", async () => {
    // El paso 11 ya reinició: se rehace la avería para comprobar que F5 conserva el estado.
    await rol(p, "Conductor");
    await p.getByRole("button", { name: "Reportar falla", exact: true }).click();
    await p.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click();
    await hay(p, "Averiada");
    await p.reload({ waitUntil: "networkidle" });
    await hay(p, "Averiada", "Incidencia: Abierta");
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await hay(p, /Reloj simulado · 06:4\d:\d\d/, "Unidad 03 · San Juan de Lurigancho · Hacia la UNI");
    await p.getByRole("button", { name: "Pausar", exact: true }).waitFor({ timeout: 3000 });
    await reiniciarDemo(p);
    await hay(p, /Reloj simulado · 06:4\d:\d\d/);
  });
  return dur;
}

(async () => {
  const nav = await chromium.launch({ channel: CANAL, headless: !CON_VENTANA, args: CON_VENTANA ? ["--window-position=-1900,80", "--window-size=1280,720"] : [] }) /* con ventana: solo en la pantalla secundaria */;
  const ctx = await nav.newContext({ viewport: { width: ANCHO, height: ALTO }, deviceScaleFactor: ESCALA, locale: "es-PE" });
  const p = await ctx.newPage();
  vigilar(p);
  console.log(`Guion literal · ${CANAL} ${nav.version()} · ${ANCHO}×${ALTO} escala ${ESCALA} · ritmo ${RITMO} · ${VUELTAS} vuelta(s)`);
  const tiempos = { portal: [], comedor: [], burra: [] };
  // Cada vuelta del Comedor empieza en el portal (Parte 0), como en el guion impreso.
  if (APP !== "burra") for (let v = 1; v <= VUELTAS; v++) {
    tiempos.portal.push(await guionPortal(p, v));
    if (APP !== "portal") tiempos.comedor.push(await guionComedor(p, v));
  }
  if (APP !== "comedor" && APP !== "portal") for (let v = 1; v <= VUELTAS; v++) tiempos.burra.push(await guionBurra(p, v));
  // Deja ambas apps en la semilla.
  for (const r of ["/comedor/estudiante/", "/burra/estudiante/"]) {
    if ((r.includes("comedor") && APP === "burra") || (r.includes("burra") && (APP === "comedor" || APP === "portal"))) continue;
    await p.goto(BASE + r, { waitUntil: "networkidle" });
    await reiniciarDemo(p).catch(() => {});
  }
  await nav.close();
  if (errores.length) console.log("Consola: " + errores.join(" | "));
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`Duración de cada vuelta (s): portal ${tiempos.portal.join(", ") || "-"} · comedor ${tiempos.comedor.join(", ") || "-"} · burra ${tiempos.burra.join(", ") || "-"}`);
  if (RITMO === "presentador") console.log(`Habla estimada (s): portal ${JSON.stringify(HABLA.portal)} · comedor ${JSON.stringify(HABLA.comedor)} · burra ${JSON.stringify(HABLA.burra)}`);
  console.log(`\nTOTAL ${resultados.length} pasos · PASA ${resultados.length - f} · FALLA ${f}`);
  process.exit(f ? 1 : 0);
})();
