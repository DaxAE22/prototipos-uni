// Recorrido de las escenas del video «Historia Demo2» (tomas t01–t22 de video/voz_d.py) sobre la copia compilada.
//
//   node docs/revision/capturas_demo2/escenas_demo2.cjs <base> [msedge|chrome]
//   p. ej.: node docs/revision/capturas_demo2/escenas_demo2.cjs http://127.0.0.1:4973 msedge
//
// Siempre sin ventana (headless). Una captura por toma en esta carpeta (tNN_*.png).
// Móvil (D2-audit): ANCHO=390 ALTO=844 SALIDA=<carpeta> → mismas tomas en 390×844, capturas en
// SALIDA y, además, cada toma falla si la página se desborda a lo ancho (scroll horizontal).
// Imprime «PASA/FALLA | tNN | detalle»; código de salida 1 si hubo FALLA o errores de consola.
const path = require("path");
let chromium;
for (const p of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"]) {
  if (!p) continue;
  try { ({ chromium } = require(p)); break; } catch { /* siguiente */ }
}
const BASE = (process.argv[2] || "http://127.0.0.1:4973").replace(/\/$/, "");
const CANAL = process.argv[3] || "msedge";
const DIR = process.env.SALIDA ? path.resolve(process.env.SALIDA) : __dirname;
const ANCHO = Number(process.env.ANCHO) || 1366;
const ALTO = Number(process.env.ALTO) || 768;
const MOVIL = ANCHO <= 480;

const resultados = [];
const errores = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function hay(p, ...textos) {
  const faltan = [];
  for (const t of textos) {
    const loc = typeof t === "string" ? p.getByText(t, { exact: true }) : p.getByText(t);
    try { await loc.first().waitFor({ state: "visible", timeout: 3000 }); } catch { faltan.push(String(t)); }
  }
  if (faltan.length) throw new Error("no se ve: " + faltan.join(" · "));
}
async function rol(p, nombre) {
  await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: nombre, exact: true }).click();
  await p.waitForLoadState("networkidle").catch(() => {});
}
async function reiniciarDemo(p) {
  await p.getByRole("button", { name: "Reiniciar demo", exact: true }).first().click();
  const c = p.getByRole("dialog").getByRole("button", { name: "Reiniciar ahora", exact: true });
  if (await c.waitFor({ state: "visible", timeout: 1500 }).then(() => true, () => false)) await c.click();
  await p.getByText("Demo reiniciada", { exact: true }).first().waitFor({ timeout: 4000 });
}
async function toma(p, id, nombre, fn) {
  const antes = errores.length;
  try {
    const det = (await fn()) || "";
    if (MOVIL) {
      const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
      if (ancho > ANCHO + 1) throw new Error(`desborde horizontal: ${ancho}px en ${ANCHO}px`);
    }
    await p.screenshot({ path: path.join(DIR, `${id}_${nombre}.png`) });
    const nuevos = errores.slice(antes);
    if (nuevos.length) throw new Error("consola: " + nuevos.join(" | ").slice(0, 300));
    resultados.push({ id, ok: true });
    console.log(`PASA  | ${id} ${nombre}${det ? " | " + det : ""}`);
  } catch (e) {
    await p.screenshot({ path: path.join(DIR, `${id}_${nombre}_FALLA.png`) }).catch(() => {});
    resultados.push({ id, ok: false });
    console.log(`FALLA | ${id} ${nombre} | ${e.message.split("\n")[0]}`);
  }
}

async function burra(p) {
  await p.goto(BASE + "/burra/conductor/", { waitUntil: "networkidle" });
  await reiniciarDemo(p);
  const flujo = () => p.getByRole("region", { name: "Iniciar turno del conductor" });

  await toma(p, "t01", "turno_pasos", async () => {
    await hay(p, "Viaje en curso");
    await p.getByRole("button", { name: "Iniciar turno", exact: true }).first().click();
    await hay(p, "Paso 1 de 6", "1. Elige la unidad");
    await flujo().getByRole("button", { name: /^Unidad 03/ }).click();
    for (const n of [2, 3, 4, 5]) {
      await flujo().getByRole("button", { name: "Siguiente", exact: true }).click();
      await hay(p, `Paso ${n} de 6`);
    }
    return "6 pasos: unidad → ruta → horómetro → combustible → chequeo";
  });

  await toma(p, "t02", "frenos_critico", async () => {
    await hay(p, "0 de 11 revisados");
    await flujo().getByRole("button", { name: "Todo OK", exact: true }).click();
    await hay(p, "11 de 11 revisados");
    const frenos = flujo().locator("li", { hasText: "Frenos de servicio y estacionamiento" });
    await frenos.getByRole("button", { name: "Observado", exact: true }).click();
    await hay(p, "Unidad bloqueada: avisa a Transporte");
  });

  await toma(p, "t03", "unidad_bloqueada", async () => {
    await flujo().getByRole("button", { name: "Registrar bloqueo y avisar a Transporte", exact: true }).click();
    await hay(p, "Unidad bloqueada — Transporte recibió la alerta");
    await p.getByRole("button", { name: "Elegir otra unidad", exact: true }).waitFor();
  });

  await toma(p, "t04", "otra_unidad", async () => {
    await p.getByRole("button", { name: "Elegir otra unidad", exact: true }).click();
    await hay(p, "Paso 1 de 6");
    const u03 = flujo().getByRole("button", { name: /^Unidad 03/ });
    if (!(await u03.isDisabled())) throw new Error("la Unidad 03 bloqueada no está deshabilitada");
    await flujo().getByRole("button", { name: /^Unidad 07/ }).click();
    await flujo().getByRole("button", { name: "Siguiente", exact: true }).click();
    // Ruta del día: San Juan de Lurigancho (la de Andrea), para que el conductor vea su aviso en «Paraderos».
    await flujo().getByRole("button", { name: /^San Juan de Lurigancho/ }).click();
    for (let i = 0; i < 3; i++) await flujo().getByRole("button", { name: "Siguiente", exact: true }).click();
    await flujo().getByRole("button", { name: "Todo OK", exact: true }).click();
    await hay(p, "11 de 11 revisados");
    return "U-03 deshabilitada; U-07 en San Juan de Lurigancho con Todo OK";
  });

  await toma(p, "t05", "viaje_iniciado", async () => {
    await flujo().getByRole("button", { name: "Siguiente", exact: true }).click();
    await hay(p, "Paso 6 de 6", /Todo listo para salir/);
    await p.getByRole("button", { name: /Iniciar viaje/ }).click();
    await hay(p, "Viaje en curso", "Unidad 07");
  });

  // Estudiante
  await rol(p, "Estudiante");
  await toma(p, "t06", "asiento_y_mapa", async () => {
    await p.getByRole("button", { name: /^Reservar asiento/ }).first().click();
    await hay(p, "Tu asiento reservado");
    await p.locator(".burra-mapa").first().waitFor();
    return "asiento reservado + mapa";
  });

  await toma(p, "t07", "en_paradero", async () => {
    await p.getByRole("button", { name: /Estoy en el paradero/ }).first().click();
    await rol(p, "Conductor");
    await hay(p, "Paraderos");
    await p.getByText(/\+1/).first().waitFor({ timeout: 3000 });
  });

  await toma(p, "t08", "respuesta_rapida", async () => {
    const bloque = p.getByRole("region", { name: "Paraderos" });
    await bloque.getByRole("button", { name: /Llego en/ }).first().click();
    await rol(p, "Estudiante");
    await p.getByRole("tab", { name: /Avisos/ }).click();
    await p.getByText(/Llego en/).first().waitFor({ timeout: 3000 });
  });

  await toma(p, "t09", "falla_a_bandeja", async () => {
    await rol(p, "Conductor");
    await p.getByRole("button", { name: "Reportar falla", exact: true }).click();
    const d = p.getByRole("dialog");
    await d.getByRole("button", { name: "Neumáticos", exact: true }).click();
    await d.getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click();
    await rol(p, "Transporte");
    await p.getByText(/Falla de neumáticos reportada en Unidad 07/).first().waitFor({ timeout: 4000 });
  });

  await p.getByRole("link", { name: "Flota y mantenimiento", exact: true }).first().click();
  await p.getByRole("heading", { name: "Flota y mantenimiento" }).waitFor();
  await toma(p, "t10", "ficha_unidad", async () => {
    await p.getByRole("button", { name: "Ver ficha de la Unidad 05" }).click();
    const f = p.getByRole("region", { name: "Ficha de la Unidad 05" });
    await f.getByText("40 asientos", { exact: true }).waitFor();
    await f.getByText("Capacidad", { exact: true }).waitFor();
    await f.getByText("Horómetro", { exact: true }).waitFor();
    const txt = await p.locator("main").innerText();
    if (/S\/|soles/i.test(txt)) throw new Error("aparece un monto en soles");
  });

  await toma(p, "t11", "preventivo", async () => {
    await p.getByRole("tab", { name: "Preventivo", exact: true }).click();
    const tabla = p.getByRole("table", { name: "Preventivo por horómetro" });
    const primera = await tabla.locator("tbody tr").first().getAttribute("data-bus");
    if (primera !== "u05") throw new Error(`primera fila ${primera}, se esperaba u05 (más urgente)`);
    await p.screenshot({ path: path.join(DIR, "t11_preventivo_antes.png") });
    await tabla.getByRole("button", { name: "Registrar preventivo Unidad 05" }).click();
    await tabla.locator("tbody tr[data-bus='u05']").getByText("Al día", { exact: true }).waitFor();
    return "u05 primero (vencido) → «Registrar preventivo» → Al día";
  });

  await toma(p, "t12", "combustible", async () => {
    await p.getByRole("tab", { name: "Combustible", exact: true }).click();
    await hay(p, "Consumo desviado del promedio", /Unidad 05: .* sobre el promedio/);
    await p.locator(".recharts-reference-line").first().waitFor({ state: "attached", timeout: 3000 });
    await p.getByLabel("Galones").fill("30");
    await p.getByLabel("Horómetro (h)").fill("1300");
    await p.getByRole("button", { name: "Registrar carga", exact: true }).click();
    await p.getByRole("table", { name: "Últimas cargas de combustible" }).getByText("1300,0 h").first().waitFor({ timeout: 3000 })
      .catch(async () => p.getByRole("table", { name: "Últimas cargas de combustible" }).getByText(/1[.,]?300[.,]0 h/).first().waitFor({ timeout: 2000 }));
  });

  await toma(p, "t13", "registro_turnos", async () => {
    await p.getByRole("link", { name: "Conductores y turnos", exact: true }).first().click();
    await p.getByRole("heading", { name: "Conductores y turnos" }).waitFor();
    const tabla = p.getByRole("table", { name: "Registro de turnos" });
    const filaU03 = tabla.locator("tbody tr[data-bus='u03']", { hasText: "Bloqueó la unidad" });
    await filaU03.first().waitFor({ timeout: 3000 });
    await tabla.locator("tbody tr[data-bus='u07']", { hasText: "En curso" }).first().waitFor();
    // D2-audit: sin duplicados ni huérfanos (antes U-07 tenía dos «En curso» y U-03 uno).
    const u07EnCurso = await tabla.locator("tbody tr[data-bus='u07']", { hasText: "En curso" }).count();
    const u03EnCurso = await tabla.locator("tbody tr[data-bus='u03']", { hasText: "En curso" }).count();
    const u03Bloqueo = await filaU03.count();
    if (u07EnCurso !== 1 || u03EnCurso !== 0 || u03Bloqueo !== 1) {
      throw new Error(`U-07 en curso=${u07EnCurso} (esperado 1), U-03 en curso=${u03EnCurso} (esperado 0), U-03 bloqueo=${u03Bloqueo} (esperado 1)`);
    }
    return "U-03 «Bloqueó la unidad / No inició» (sin turno en curso) y una sola fila U-07 «En curso»";
  });
}

async function comedor(p) {
  await p.goto(BASE + "/comedor/estudiante/", { waitUntil: "networkidle" });
  await reiniciarDemo(p);
  await toma(p, "t14", "menu_raciones", async () => {
    await hay(p, "Almuerzo de hoy", "60 disponibles", "Menú del servicio");
  });
  await toma(p, "t15", "turno_modalidad", async () => {
    await p.getByRole("button", { name: "Reservar ración", exact: true }).click();
    await hay(p, "Comer en el comedor", "Para llevar");
    await p.getByRole("button", { name: "Continuar al turno", exact: true }).click();
    await hay(p, "2. Elige tu turno");
  });
  await toma(p, "t16", "qr", async () => {
    await p.getByRole("button", { name: "Revisar resumen", exact: true }).click();
    await p.getByRole("button", { name: "Confirmar reserva", exact: true }).click();
    await hay(p, "Reserva confirmada", "Código R-000673");
    if ((await p.locator("main svg, main canvas").count()) < 2) throw new Error("sin QR ni código de barras");
  });
  await rol(p, "Operador");
  const campo = () => p.getByLabel("Pasa el carnet o escribe el código");
  await toma(p, "t17", "puerta_valida", async () => {
    await campo().fill("20260001B");
    await p.getByRole("button", { name: "Validar ingreso", exact: true }).click();
    await hay(p, "VÁLIDA", "R-000673");
  });
  await toma(p, "t18", "ya_utilizada", async () => {
    await espera(800);
    await campo().fill("20260001B");
    await p.getByRole("button", { name: "Validar ingreso", exact: true }).click();
    await hay(p, "YA UTILIZADA");
  });
  await rol(p, "Administrador");
  await toma(p, "t19", "centro_control", async () => {
    await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    await hay(p, "En comedor 97 · Para llevar 24");
  });
  await toma(p, "t20", "actividad_puerta", async () => {
    const bit = p.getByRole("button", { name: /Bitácora reciente/ });
    if ((await bit.getAttribute("aria-expanded")) !== "true") throw new Error("la bitácora no empieza abierta (D2-2)");
    await hay(p, /^Validación rechazada/);
    await p.getByRole("region", { name: /Bitácora reciente/ }).scrollIntoViewIfNeeded().catch(() => {});
  });
  await toma(p, "t21", "menus_fecha", async () => {
    await p.getByRole("link", { name: /Menús/ }).first().click();
    await p.waitForLoadState("networkidle").catch(() => {});
    await hay(p, /Borrador|Programado|Publicado/);
  });
  await toma(p, "t22", "no_recogidos", async () => {
    await p.getByRole("link", { name: /No recogidos/ }).first().click();
    await p.waitForLoadState("networkidle").catch(() => {});
    await p.getByRole("heading", { name: /No recogidos/ }).first().waitFor();
  });
}

(async () => {
  if (!chromium) { console.log("Falta playwright (variable PLAYWRIGHT)"); process.exit(1); }
  const nav = await chromium.launch({ channel: CANAL, headless: true });
  const ctx = await nav.newContext({ viewport: { width: ANCHO, height: ALTO }, locale: "es-PE" });
  await ctx.route(/tile\.openstreetmap/, (r) => r.abort());
  const p = await ctx.newPage();
  p.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text() + " " + (m.location()?.url || "");
    if (/tile\.openstreetmap|ERR_INTERNET|ERR_FAILED|net::/.test(t)) return;
    errores.push(m.text());
  });
  p.on("pageerror", (e) => errores.push("pageerror: " + e.message));
  try {
    await burra(p);
    await comedor(p);
    // Portada (abre / cierre2): dos aplicaciones independientes
    await p.goto(BASE + "/", { waitUntil: "networkidle" });
    await toma(p, "t00", "portada", async () => {
      await hay(p, "Comedor UNI y La Burra UNI");
      const n = await p.locator("main ul > li a").count();
      if (n !== 2) throw new Error(`portada con ${n} tarjetas`);
    });
  } finally {
    await nav.close();
  }
  const malas = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL: ${resultados.length - malas}/${resultados.length} PASA`);
  process.exit(malas ? 1 : 0);
})();
