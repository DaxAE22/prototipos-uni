// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Batería F (A1-B2): casos nuevos tras la auditoría cruzada.
// Uso: BASE=http://localhost:4867 node f.cjs [canal]
const fs = require("fs");
const path = require("path");
const { chromium, CAPS, SALIDA } = require("./pw.cjs");

const BASE = process.env.BASE || "http://localhost:4867";
const CANAL = process.argv[2] || "msedge";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const anotar = (caso, ok, d = "") => { resultados.push({ caso, ok, d }); console.log(`${ok ? "PASA " : "FALLA"} | ${caso}${d ? " | " + d : ""}`); };

function vigilar(pagina, errores) {
  pagina.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const donde = m.location()?.url || "";
    if (/openstreetmap/.test(donde + m.text())) return; // teselas sin red: error del navegador, no de la app
    errores.push(`[${m.type()}] ${m.text()} @ ${donde}`);
  });
  pagina.on("pageerror", (e) => errores.push(`[pageerror] ${e.message}`));
}
async function abrir({ ancho = 1366, alto = 768, movil = false, escala = 1, contarTimers = false } = {}) {
  const navegador = await chromium.launch({ channel: CANAL, headless: true });
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, deviceScaleFactor: escala, locale: "es-PE" });
  if (contarTimers) {
    // Cuenta los intervalos de 1 s activos (el reloj de la demo usa uno).
    await contexto.addInitScript(() => {
      const activos = new Map();
      const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window);
      window.setInterval = (fn, ms, ...a) => { const id = si(fn, ms, ...a); activos.set(id, ms); return id; };
      window.clearInterval = (id) => { activos.delete(id); return ci(id); };
      window.__intervalos1s = () => [...activos.values()].filter((ms) => ms === 1000).length;
    });
  }
  const errores = [];
  const pagina = await contexto.newPage();
  vigilar(pagina, errores);
  return { navegador, contexto, pagina, errores };
}
async function ir(pagina, ruta) { await pagina.goto(BASE + ruta, { waitUntil: "domcontentloaded" }); await pagina.waitForSelector("main", { timeout: 15000 }); await espera(1200); }
const texto = (p) => p.evaluate(() => document.body.innerText);
async function eta(p) { const t = await p.locator('[data-testid="eta-principal"]').first().innerText().catch(() => ""); const m = t.match(/(\d+) min/); return { texto: t, min: m ? Number(m[1]) : /Llegando/.test(t) ? 0 : null }; }
const toastsError = (p) => p.locator('[data-sonner-toast][data-type="error"]').count();
const recuperacion = async (p) => /Algo salió mal|Reiniciar demo y volver/i.test(await texto(p));
async function guardado(p) { await espera(3300); return p.evaluate(() => JSON.parse(localStorage.getItem("uni-burra-v2")).state); }
async function elegir(p, idTrigger, opcion) {
  await p.locator(`#${idTrigger}`).click(); await espera(250);
  await p.getByRole("option", { name: opcion }).click(); await espera(400);
}
async function caso(nombre, fn) {
  if (process.env.SOLO && !nombre.startsWith(process.env.SOLO)) return;
  try { const [ok, d] = await fn(); anotar(`F ${nombre}`, ok, d); }
  catch (e) { anotar(`F ${nombre}`, false, `excepción: ${e.message.split("\n")[0]}`); }
}

(async () => {
  // F1 Estado guardado corrupto: unidad con ruta desconocida y preferencias inválidas.
  for (const [nombre, alterar] of [
    ["unidad con ruta desconocida", (g) => { g.state.buses[3].rutaId = "ruta-x"; }],
    ["preferencias rutaId/paraderoId inválidos", (g) => { g.state.preferencias.rutaId = "invalida"; g.state.preferencias.paraderoId = "sjl-6"; g.state.preferencias.favorito = "zzz"; }],
    ["paradero de otra ruta", (g) => { g.state.preferencias.rutaId = "carabayllo"; g.state.preferencias.paraderoId = "sjl-6"; }],
    ["elemento null en la flota", (g) => { g.state.buses.push(null); }],
    ["reemplazo con unidad inexistente", (g) => { g.state.incidencias.unshift({ ...g.state.incidencias[0], id: "inc-x", estado: "EN_REVISION", busReemplazoId: "u99" }); }],
  ]) {
    await caso(`estado guardado corrupto (${nombre}): ETA válido y cambio de paradero`, async () => {
      const { navegador, pagina, errores } = await abrir();
      await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(3500);
      await pagina.evaluate((src) => { const g = JSON.parse(localStorage.getItem("uni-burra-v2")); (0, eval)(src)(g); localStorage.setItem("uni-burra-v2", JSON.stringify(g)); }, `(${alterar.toString()})`);
      const d = [];
      let ok = true;
      for (const r of ["/burra/estudiante/", "/burra/conductor/", "/burra/admin/"]) {
        await ir(pagina, r); await espera(600);
        if (await recuperacion(pagina)) { ok = false; d.push(`${r} cae a recuperación`); }
      }
      await ir(pagina, "/burra/estudiante/");
      const e1 = await eta(pagina);
      const sinServicio = (await texto(pagina)).includes("Sin servicio disponible");
      // Cambiar de paradero con el selector (el segundo de la lista).
      await pagina.locator("#selector-paradero-estudiante").click(); await espera(250);
      await pagina.getByRole("option").nth(1).click(); await espera(600);
      const errToast = await toastsError(pagina);
      const e2 = await eta(pagina);
      const tieneEta = e1.min !== null || /Ya pasó/.test(e1.texto);
      ok = ok && tieneEta && !sinServicio && errToast === 0 && e2.texto.length > 0 && errores.length === 0;
      d.push(`eta=${e1.texto.replace(/\n/g, " ")} sinServicio=${sinServicio} trasCambio=${e2.texto.replace(/\n/g, " ")} toastError=${errToast}`, ...errores);
      await navegador.close();
      return [ok, d.join(" || ")];
    });
  }

  const { navegador, contexto, pagina, errores } = await abrir();
  await ir(pagina, "/burra/admin/?reiniciar=1");

  // F2 Simulaciones sobre unidades incompatibles.
  await caso("simulaciones sobre unidad incompatible (06 sin señal, 09 fuera de servicio)", async () => {
    const antes = errores.length;
    await elegir(pagina, "sim-bus-objetivo", /Unidad 06/);
    const retraso06 = await pagina.getByRole("button", { name: /Simular retraso/ }).isDisabled();
    const motivo06 = (await texto(pagina)).includes("La Unidad 06 figura como «Sin señal»");
    const senal06 = await pagina.getByRole("button", { name: /Restablecer señal \(Unidad 06\)/ }).isEnabled();
    await elegir(pagina, "sim-bus-objetivo", /Unidad 09/);
    const retraso09 = await pagina.getByRole("button", { name: /Simular retraso/ }).isDisabled();
    const senal09 = await pagina.getByRole("button", { name: /Simular pérdida de señal/ }).isDisabled();
    const t09 = await texto(pagina); const motivo09 = (t09.includes("La Unidad 09 figura como «Fuera de servicio»") ? 1 : 0) + (t09.includes("La Unidad 09 no está en servicio") ? 1 : 0);
    // Forzar el clic sobre el botón deshabilitado no debe crear incidencias ni avisos.
    const st0 = await guardado(pagina);
    await pagina.getByRole("button", { name: /Simular retraso/ }).click({ force: true }).catch(() => {});
    const st = await guardado(pagina);
    const retrasos = st.incidencias.length - st0.incidencias.length + (st.avisos.length - st0.avisos.length);
    await elegir(pagina, "sim-bus-objetivo", /Unidad 03/);
    const ok03 = await pagina.getByRole("button", { name: /Simular retraso \(Unidad 03\)/ }).isEnabled();
    await pagina.screenshot({ path: path.join(CAPS, `F2_${CANAL}.png`) });
    return [retraso06 && motivo06 && senal06 && retraso09 && senal09 && motivo09 === 2 && retrasos === 0 && ok03 && errores.length === antes,
      `retraso06Deshab=${retraso06} motivo06=${motivo06} restablecer06=${senal06} retraso09Deshab=${retraso09} senal09Deshab=${senal09} motivos09=${motivo09} retrasos=${retrasos} retraso03=${ok03} ${errores.slice(antes).join(" || ")}`];
  });

  // F3 Doble clic espaciado (> 500 ms) en «Asignar reemplazo».
  await caso("«Asignar reemplazo» con doble clic espaciado (> 500 ms)", async () => {
    const antes = errores.length;
    await pagina.getByRole("button", { name: "Simular avería unidad 03" }).click(); await espera(700);
    await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click();
    const dlg = pagina.getByRole("dialog");
    const asignar = dlg.getByRole("button", { name: "Asignar reemplazo" });
    await asignar.click(); await espera(800);
    const segundoVisible = await asignar.count();
    if (segundoVisible) await asignar.click().catch(() => {});
    await espera(800);
    const st = await guardado(pagina);
    const inc = st.incidencias.find((i) => i.tipo === "AVERIA" && i.estado !== "RESUELTA");
    const avisosReemplazo = st.avisos.filter((a) => /reemplazo/i.test(a.titulo + " " + a.mensaje)).length;
    const explicacion = await dlg.getByText(/ya tiene reemplazo asignado/).count();
    await pagina.keyboard.press("Escape");
    return [segundoVisible === 0 && explicacion === 1 && !!inc?.busReemplazoId && avisosReemplazo <= 1 && errores.length === antes,
      `botonTrasAsignar=${segundoVisible} explicacion=${explicacion} reemplazo=${inc?.busReemplazoId} avisosReemplazo=${avisosReemplazo} ${errores.slice(antes).join(" || ")}`];
  });

  // F4 Tabla con teclado, filtros y selección se limpian con Reiniciar demo (aquí y desde otra ventana).
  await caso("filtros y unidad seleccionada se limpian al reiniciar (misma ventana y otra ventana)", async () => {
    const antes = errores.length;
    await elegir(pagina, "filtro-ruta-flota", "San Juan de Lurigancho");
    const fila = pagina.getByRole("table").getByRole("button", { name: /Unidad 04/ });
    await fila.focus(); await pagina.keyboard.press("Enter"); await espera(300);
    const sel1 = await fila.getAttribute("aria-pressed");
    await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(900);
    const filtro1 = await pagina.locator("#filtro-ruta-flota").innerText();
    const sel1b = await pagina.locator("table [aria-pressed=true]").count();
    // Desde otra ventana
    await elegir(pagina, "filtro-ruta-flota", "San Juan de Lurigancho");
    await pagina.getByRole("table").getByRole("button", { name: /Unidad 04/ }).click(); await espera(300);
    await pagina.getByRole("button", { name: "Simular desvío" }).click(); await espera(3600);
    const otra = await contexto.newPage(); vigilar(otra, errores);
    await otra.goto(BASE + "/burra/estudiante/"); await otra.waitForSelector("main"); await espera(1200);
    await otra.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1500);
    await otra.close();
    await pagina.bringToFront(); await espera(1500);
    const filtro2 = await pagina.locator("#filtro-ruta-flota").innerText();
    const sel2 = await pagina.locator("table [aria-pressed=true]").count();
    const ok = sel1 === "true" && /Todas las rutas/.test(filtro1) && sel1b === 0 && /Todas las rutas/.test(filtro2) && sel2 === 0 && errores.length === antes;
    return [ok, `teclado=${sel1} filtroTrasReinicio=${filtro1} selTrasReinicio=${sel1b} filtroOtraVentana=${filtro2} selOtraVentana=${sel2} ${errores.slice(antes).join(" || ")}`];
  });

  // F5 Marcadores: una sola parada de tabulación por bus, Enter abre la ficha; U09 no queda bajo U04.
  await caso("marcadores de bus: una parada de tabulación, Enter selecciona; M09 visible junto a U04", async () => {
    const antes = errores.length;
    await ir(pagina, "/burra/admin/?reiniciar=1"); await espera(1000);
    const enfocablesInternos = await pagina.locator(".burra-marcador-bus [tabindex]").count();
    const externos = await pagina.locator(".burra-marcador-bus[tabindex='0']").count();
    const m = pagina.locator(".burra-marcador-bus[aria-label*='Unidad 05']");
    await m.focus(); await pagina.keyboard.press("Enter"); await espera(500);
    const ficha = (await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 05'] [data-seleccionado='true']").count()) > 0 ? 2 : 0;
    // Enter sobre un paradero enfocado (Estudiante) también lo elige.
    await ir(pagina, "/burra/estudiante/"); await espera(800);
    await pagina.locator('.burra-marcador-paradero[title="San Martín"]').focus(); await pagina.keyboard.press("Enter");
    const parTecla = (await guardado(pagina)).preferencias.paraderoId;
    await ir(pagina, "/burra/admin/"); await espera(800);
    const box = async (n) => pagina.locator(`.burra-marcador-bus[aria-label*='Unidad ${n},']`).boundingBox();
    const b4 = await box("04"), b9 = await box("09");
    const solape = b4 && b9 ? Math.max(0, Math.min(b4.x + b4.width, b9.x + b9.width) - Math.max(b4.x, b9.x)) * Math.max(0, Math.min(b4.y + b4.height, b9.y + b9.height) - Math.max(b4.y, b9.y)) : -1;
    const visible9 = b9 ? 1 - solape / (b9.width * b9.height) : 0;
    await pagina.screenshot({ path: path.join(CAPS, `F5_flota_${CANAL}.png`) });
    return [enfocablesInternos === 0 && externos === 9 && ficha >= 2 && parTecla === "sjl-4" && visible9 >= 0.6 && errores.length === antes,
      `internosConTabindex=${enfocablesInternos} marcadoresEnfocables=${externos} enter05Seleccionada=${ficha > 0} enterParadero=${parTecla} M09visible=${Math.round(visible9 * 100)}% ${errores.slice(antes).join(" || ")}`];
  });
  await navegador.close();

  // F6 Paraderos del mapa: zona táctil de 44 px en celular, toque cambia de paradero.
  await caso("paraderos del mapa: 44 px en celular y el toque selecciona", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(1500);
    const cajas = await pagina.locator(".burra-marcador-paradero").evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
    const todas44 = cajas.length === 8 && cajas.every(([w, h]) => w >= 44 && h >= 44);
    const velocidad = await pagina.getByRole("button", { name: "Normal" }).first().boundingBox();
    const antesSt = (await guardado(pagina)).preferencias.paraderoId;
    // Un paradero no seleccionado que quede dentro del mapa visible; se toca su borde (a 18 px
    // del centro), fuera del punto dibujado de 14 px, para probar la zona táctil de 44 px.
    const mapa = await pagina.locator(".burra-mapa").boundingBox();
    const candidatos = await pagina.locator(".burra-marcador-paradero").evaluateAll((els) => els
      .filter((e) => !e.querySelector(".burra-paradero-circulo"))
      .map((e) => { const r = e.getBoundingClientRect(); return { t: e.getAttribute("title"), x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    const visible = candidatos.find((c) => c.x > mapa.x + 30 && c.x < mapa.x + mapa.width - 30 && c.y > mapa.y + 60 && c.y < mapa.y + mapa.height - 30);
    const nombre = visible?.t;
    if (visible) { await pagina.touchscreen.tap(visible.x + 18, visible.y); await espera(600); }
    const despues = (await guardado(pagina)).preferencias.paraderoId;
    await pagina.screenshot({ path: path.join(CAPS, `F6_paraderos_${CANAL}.png`) });
    const ok = todas44 && velocidad && velocidad.height >= 44 && despues !== antesSt && errores.length === 0;
    await navegador.close();
    return [ok, `cajas=${JSON.stringify(cajas)} botonNormalAlto=${velocidad?.height} toque ${antesSt}→${despues} (${nombre}) ${errores.join(" || ")}`];
  });

  // F7 Perder internet a mitad de sesión.
  await caso("se pierde internet a mitad de sesión (cambio de ruta y zoom)", async () => {
    const { navegador, contexto, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(2500);
    await contexto.setOffline(true);
    const e1 = await eta(pagina);
    await pagina.getByRole("button", { name: /Carabayllo/ }).first().click(); await espera(800);
    await pagina.locator(".leaflet-control-zoom-in").click(); await espera(800);
    await pagina.locator(".leaflet-control-zoom-out").click(); await espera(800);
    await pagina.getByRole("button", { name: /San Juan de Lurigancho/ }).first().click(); await espera(5000);
    const e2 = await eta(pagina);
    const buses = await pagina.locator(".burra-marcador-bus").count();
    const recup = await recuperacion(pagina);
    await pagina.screenshot({ path: path.join(CAPS, `F7_offline_${CANAL}.png`) });
    await contexto.setOffline(false);
    await navegador.close();
    return [e1.min !== null && e2.min !== null && buses >= 1 && !recup && errores.length === 0, `eta ${e1.texto} → ${e2.texto} buses=${buses} recuperacion=${recup} ${errores.join(" || ")}`];
  });

  // F8 Ida y vuelta entre apps: un solo temporizador.
  await caso("ida y vuelta /burra/estudiante/ → / → atrás: un solo temporizador", async () => {
    const { navegador, pagina, errores } = await abrir({ contarTimers: true });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const t1 = await pagina.evaluate(() => window.__intervalos1s());
    for (let i = 0; i < 3; i++) {
      await pagina.goto(BASE + "/"); await espera(800);
      await pagina.goBack(); await pagina.waitForSelector("main"); await espera(1200);
    }
    // Navegación interna (sin recarga): enlace al inicio y de vuelta.
    const tIn = await pagina.evaluate(() => window.__intervalos1s());
    const e1 = await eta(pagina); await espera(4000); const e2 = await eta(pagina);
    await navegador.close();
    return [t1 === 1 && tIn === 1 && e2.min !== null && e2.min <= e1.min && errores.length === 0, `intervalos1s inicio=${t1} trasIdaVuelta=${tIn} eta ${e1.texto} → ${e2.texto} ${errores.join(" || ")}`];
  });

  // F9 Cambio repetido de pestañas Mapa/Horarios/Avisos.
  await caso("cambio repetido de pestañas Mapa/Horarios/Avisos (15 ciclos)", async () => {
    const { navegador, pagina, errores } = await abrir({ contarTimers: true });
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    for (let i = 0; i < 15; i++) for (const t of ["Horarios", "Avisos", "Mapa"]) { await pagina.getByRole("tab", { name: new RegExp(t) }).click(); await espera(120); }
    await espera(1000);
    const mapas = await pagina.locator(".leaflet-container").count();
    const buses = await pagina.locator(".burra-marcador-bus").count();
    const timers = await pagina.evaluate(() => window.__intervalos1s());
    const e = await eta(pagina);
    await navegador.close();
    return [mapas === 1 && buses >= 1 && timers === 1 && e.min !== null && errores.length === 0, `mapas=${mapas} buses=${buses} intervalos1s=${timers} eta=${e.texto} ${errores.join(" || ")}`];
  });

  // F10 F5 y Reiniciar sobre el paradero favorito.
  await caso("F5 conserva el paradero favorito y Reiniciar lo devuelve a la semilla", async () => {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    await pagina.locator("#selector-paradero-estudiante").click(); await espera(250);
    await pagina.getByRole("option").nth(2).click(); await espera(400);
    await pagina.getByRole("button", { name: "Guardar paradero como favorito" }).click(); await espera(3500);
    const g1 = (await guardado(pagina)).preferencias;
    await pagina.reload(); await pagina.waitForSelector("main"); await espera(1500);
    const tras5 = await pagina.getByRole("button", { name: "Quitar paradero de favoritos" }).count();
    const g2 = (await guardado(pagina)).preferencias;
    await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(800);
    const g3 = (await guardado(pagina)).preferencias;
    await navegador.close();
    return [g1.favorito === g1.paraderoId && g1.favorito !== "sjl-6" && tras5 === 1 && g2.favorito === g1.favorito && g3.favorito === "sjl-6" && errores.length === 0,
      `guardado=${g1.favorito} trasF5=${g2.favorito} botonFavorito=${tras5} trasReiniciar=${g3.favorito} ${errores.join(" || ")}`];
  });

  // F11 El rótulo permanente y el orden siguen al paradero elegido (mapa y selector, varias veces).
  await caso("rótulo permanente sigue al paradero elegido (mapa y selector, ×6)", async () => {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(1200);
    const fallos = [];
    const revisar = async (paso) => {
      const st = await guardado(pagina);
      const r = await pagina.evaluate(() => {
        const rotulos = [...document.querySelectorAll(".burra-mapa .leaflet-tooltip")].map((t) => t.textContent.trim());
        const activos = [...document.querySelectorAll(".burra-mapa .burra-paradero-circulo")].map((c) => c.closest(".burra-marcador-paradero")?.getAttribute("title"));
        const z = [...document.querySelectorAll(".burra-mapa .burra-marcador-paradero")].filter((e) => Number(e.style.zIndex) > 0 && e.querySelector(".burra-paradero-circulo") === null).length;
        return { rotulos, activos };
      });
      const nombre = await pagina.locator("#selector-paradero-estudiante").innerText();
      const okPaso = r.rotulos.length === 1 && nombre.includes(r.rotulos[0]) && r.activos.length === 1 && r.activos[0] === r.rotulos[0];
      if (!okPaso) fallos.push(`${paso}: elegido=${st.preferencias.paraderoId}/${nombre.trim()} rotulos=${JSON.stringify(r.rotulos)} activos=${JSON.stringify(r.activos)}`);
    };
    for (let i = 0; i < 3; i++) {
      // Por el mapa: un paradero no seleccionado visible (el mapa a la vista y bajo la barra superior).
      await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(300);
      const mapa = await pagina.locator(".burra-mapa").boundingBox();
      const c = await pagina.locator(".burra-marcador-paradero").evaluateAll((els) => els.filter((e) => !e.querySelector(".burra-paradero-circulo"))
        .map((e) => { const r = e.getBoundingClientRect(); const x = r.x + r.width / 2, y = r.y + r.height / 2; return { x, y, libre: e.contains(document.elementFromPoint(x, y)) }; }).filter((p) => p.libre));
      const v = c.filter((p) => p.x > mapa.x + 30 && p.x < mapa.x + mapa.width - 30 && p.y > mapa.y + 60 && p.y < mapa.y + mapa.height - 30)[i % 2];
      if (v) {
        const antesId = (await guardado(pagina)).preferencias.paraderoId;
        await pagina.mouse.click(v.x, v.y); await espera(700);
        const despuesId = (await guardado(pagina)).preferencias.paraderoId;
        if (despuesId === antesId) fallos.push(`mapa ${i}: el clic no cambió el paradero (${antesId})`);
        await revisar(`mapa ${i}`);
      } else fallos.push(`mapa ${i}: sin paradero visible`);
      // Por el selector
      await pagina.locator("#selector-paradero-estudiante").click(); await espera(250);
      await pagina.getByRole("option").nth((i * 3 + 1) % 8).click(); await espera(700);
      await revisar(`selector ${i}`);
    }
    const ver = pagina.getByRole("button", { name: /Ver ruta completa/ });
    if (await ver.count()) { await ver.first().click(); await espera(800); await revisar("ver ruta completa"); }
    await pagina.screenshot({ path: path.join(CAPS, `F11_rotulo_${CANAL}.png`) });
    await navegador.close();
    return [fallos.length === 0 && errores.length === 0, fallos.join(" || ") + " " + errores.join(" || ")];
  });

  // F12 Textos del mapa en español (zoom, atribución) en Estudiante y Transporte.
  await caso("textos del mapa en español (zoom y atribución)", async () => {
    const { navegador, pagina, errores } = await abrir();
    const d = []; let ok = true;
    for (const r of ["/burra/estudiante/?reiniciar=1", "/burra/admin/"]) {
      await ir(pagina, r); await espera(800);
      const t = await pagina.evaluate(() => {
        const m = document.querySelector(".burra-mapa .leaflet-container") || document.querySelector(".leaflet-container");
        const attrs = [...m.querySelectorAll("[title],[aria-label]")].flatMap((e) => [e.getAttribute("title"), e.getAttribute("aria-label")]).filter(Boolean);
        return { attrs, atrib: m.querySelector(".leaflet-control-attribution")?.textContent || "", texto: m.innerText };
      });
      const ingles = t.attrs.concat([t.atrib, t.texto]).filter((x) => /Zoom|Close|JavaScript|interactive|popup/i.test(x));
      const okR = t.attrs.includes("Acercar") && t.attrs.includes("Alejar") && ingles.length === 0 && /OpenStreetMap/.test(t.atrib) && !/🇺🇦/.test(t.atrib);
      ok = ok && okR; d.push(`${r}: ingles=${JSON.stringify(ingles)} atrib="${t.atrib}" acercar=${t.attrs.includes("Acercar")}`);
    }
    await navegador.close();
    return [ok && errores.length === 0, d.join(" | ") + " " + errores.join(" || ")];
  });

  // F13 Ruta cancelada: retraso desactivado con explicación e Indicadores «Sin servicio».
  await caso("ruta cancelada: retraso desactivado e indicador «Sin servicio»", async () => {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/admin/?reiniciar=1"); await espera(800);
    await elegir(pagina, "sim-ruta-objetivo", /San Juan de Lurigancho/);
    await pagina.getByRole("button", { name: /Simular cancelación/ }).click(); await espera(800);
    await elegir(pagina, "sim-bus-objetivo", /Unidad 04/);
    const deshab = await pagina.getByRole("button", { name: /Simular retraso/ }).isDisabled();
    const motivo = (await texto(pagina)).includes("La ruta de la Unidad 04 está sin servicio");
    await elegir(pagina, "sim-bus-objetivo", /Unidad 05/);
    const otra = await pagina.getByRole("button", { name: /Simular retraso \(Unidad 05\)/ }).isEnabled();
    await espera(3500);
    await pagina.getByRole("link", { name: /Indicadores/ }).first().click(); await espera(1500);
    const tarjeta = await pagina.locator("li", { hasText: "San Juan de Lurigancho" }).filter({ hasText: "Cancelada" }).first().innerText().catch(() => "");
    const sinServ = /Sin servicio/.test(tarjeta) && /Servicio suspendido \(3 unidades asignadas\)/.test(tarjeta) && !/\d+%/.test(tarjeta) && !/en ruta/.test(tarjeta);
    await pagina.screenshot({ path: path.join(CAPS, `F13_${CANAL}.png`), fullPage: true });
    await navegador.close();
    return [deshab && motivo && otra && sinServ && errores.length === 0, `retrasoDeshab=${deshab} motivo=${motivo} retraso05=${otra} tarjeta="${tarjeta.replace(/\s+/g, " ")}" ${errores.join(" || ")}`];
  });

  // F14 Estado en femenino y el mismo en Conductor y Transporte tras la avería.
  await caso("estado «Averiada» igual en Conductor y Transporte", async () => {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/admin/?reiniciar=1"); await espera(500);
    await pagina.getByRole("button", { name: /Simular avería unidad 03/ }).click(); await espera(3800);
    await elegir(pagina, "sim-bus-objetivo", /Unidad 03/);
    const tAdmin = await texto(pagina);
    await ir(pagina, "/burra/conductor/"); const tCond = await texto(pagina);
    await ir(pagina, "/burra/estudiante/"); await espera(500);
    const aria = await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 03']").first().getAttribute("aria-label").catch(() => "");
    const masc = [tAdmin, tCond, aria].filter((t) => /Averiado|Retrasado|Detenido/.test(t)).length;
    const ok = /figura como «Averiada»/.test(tAdmin) && /Averiada/.test(tCond) && /Averiada/.test(aria) && masc === 0;
    await navegador.close();
    return [ok && errores.length === 0, `admin=${/figura como «Averiada»/.test(tAdmin)} cond=${/Averiada/.test(tCond)} aria="${aria}" masculinos=${masc} ${errores.join(" || ")}`];
  });

  // F15 Paraderos vecinos superpuestos en «Ver ruta completa» (celular): gana el más cercano al toque.
  await caso("paraderos vecinos en ruta completa: gana el más cercano al toque", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 390, alto: 844, movil: true, escala: 2 });
    await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(3500);
    await pagina.evaluate(() => { const g = JSON.parse(localStorage.getItem("uni-burra-v2")); g.state.preferencias.rutaId = "carabayllo"; g.state.preferencias.paraderoId = "carabayllo-1"; localStorage.setItem("uni-burra-v2", JSON.stringify(g)); });
    await ir(pagina, "/burra/estudiante/"); await espera(800);
    await pagina.getByRole("button", { name: /Ver ruta completa/ }).first().click(); await espera(1200);
    const d = []; let ok = true;
    for (const [nombre, id] of [["Pascana", "carabayllo-4"], ["Belaúnde", "carabayllo-5"], ["Pascana", "carabayllo-4"]]) {
      const c = await pagina.locator(`.burra-marcador-paradero[title="${nombre}"]`).evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      await pagina.touchscreen.tap(c.x, c.y); await espera(700);
      const st = await guardado(pagina);
      const okT = st.preferencias.paraderoId === id; ok = ok && okT; d.push(`${nombre}->${st.preferencias.paraderoId}`);
    }
    await pagina.screenshot({ path: path.join(CAPS, `F15_${CANAL}.png`) });
    await navegador.close();
    return [ok && errores.length === 0, d.join(" ") + " " + errores.join(" || ")];
  });

  // F16 El rótulo del paradero elegido por el mapa sigue tras perder el foco; nunca hay dos rótulos.
  await caso("rótulo sigue tras perder el foco (Ver ruta completa, fondo, Tab)", async () => {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1"); await espera(1200);
    const rotulos = () => pagina.evaluate(() => [...document.querySelectorAll(".burra-mapa .leaflet-tooltip")].filter((t) => getComputedStyle(t).opacity !== "0").map((t) => t.textContent.trim()));
    const d = []; let ok = true;
    const quitar = [
      ["Ver ruta completa", async () => { await pagina.getByRole("button", { name: /Ver ruta completa/ }).first().click(); }],
      ["fondo del mapa", async () => { const m = await pagina.locator(".burra-mapa").boundingBox(); await pagina.mouse.click(m.x + 15, m.y + m.height - 40); }],
      ["Tab", async () => { await pagina.keyboard.press("Tab"); }],
    ];
    for (const [nombre, fn] of quitar) {
      for (const via of ["clic", "Enter"]) {
        const objetivo = via === "clic" ? "San Carlos" : "Bayóvar";
        const el = pagina.locator(`.burra-marcador-paradero[title="${objetivo}"]`);
        await pagina.locator(".burra-mapa").scrollIntoViewIfNeeded(); await espera(300);
        // Si una unidad pasa justo encima del paradero, se toca la parte visible del pin (como haría una persona).
        if (via === "clic") { const b = await el.boundingBox(); const p = await pagina.evaluate(([bx, by, bw, bh, t]) => { for (const fy of [0.5, 0.3, 0.7, 0.15, 0.85]) for (const fx of [0.5, 0.3, 0.7, 0.15, 0.85]) { const x = bx + bw * fx, y = by + bh * fy; const e = document.elementFromPoint(x, y); if (e && e.closest("[title]")?.getAttribute("title") === t) return [x, y]; } return [bx + bw / 2, by + bh / 2]; }, [b.x, b.y, b.width, b.height, objetivo]); await pagina.mouse.click(p[0], p[1]); } else { await el.focus(); await pagina.keyboard.press("Enter"); }
        await espera(700);
        const r0 = await rotulos();
        await fn(); await espera(900);
        const r1 = await rotulos();
        const okC = r0.length === 1 && r0[0] === objetivo && r1.length === 1 && r1[0] === objetivo;
        ok = ok && okC; d.push(`${via}+${nombre}: ${JSON.stringify(r0)}→${JSON.stringify(r1)}`);
        // devolver a Los Postes por el selector para el siguiente ciclo
        await pagina.locator("#selector-paradero-estudiante").click(); await espera(250);
        await pagina.getByRole("option", { name: /Los Postes/ }).click(); await espera(600);
      }
    }
    await navegador.close();
    return [ok && errores.length === 0, d.join(" | ") + " " + errores.join(" || ")];
  });

  // F17 Espacio y Enter sobre un marcador seleccionan sin desplazar la página.
  await caso("Espacio/Enter en marcadores no desplazan la página", async () => {
    const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 600 });
    const d = []; let ok = true;
    for (const [ruta, sel, esperado] of [["/burra/estudiante/?reiniciar=1", '.burra-marcador-paradero[title="San Martín"]', "sjl-4"], ["/burra/admin/", ".burra-marcador-bus[aria-label*='Unidad 05']", "u05"]]) {
      await ir(pagina, ruta); await espera(800);
      for (const tecla of ["Space", "Enter"]) {
        await pagina.evaluate(() => window.scrollTo(0, 0));
        await pagina.locator(sel).focus(); const y0 = await pagina.evaluate(() => window.scrollY);
        await pagina.keyboard.press(tecla); await espera(600);
        const y1 = await pagina.evaluate(() => window.scrollY);
        let elegido;
        if (esperado.startsWith("sjl")) elegido = (await guardado(pagina)).preferencias.paraderoId;
        else elegido = (await pagina.locator(`${sel} [data-seleccionado='true']`).count()) > 0 ? "u05" : "no";
        const okT = y0 === y1 && elegido === esperado; ok = ok && okT;
        d.push(`${ruta.split("/")[2]} ${tecla}: scroll ${y0}→${y1} elegido=${elegido}`);
        if (esperado.startsWith("sjl")) { await pagina.locator("#selector-paradero-estudiante").click(); await espera(250); await pagina.getByRole("option", { name: /Los Postes/ }).click(); await espera(500); }
      }
    }
    await navegador.close();
    return [ok && errores.length === 0, d.join(" | ") + " " + errores.join(" || ")];
  });

  fs.writeFileSync(path.join(SALIDA, `resultados_F_${CANAL}.json`), JSON.stringify(resultados, null, 1));
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos · PASA ${resultados.length - f} · FALLA ${f}`);
})();
