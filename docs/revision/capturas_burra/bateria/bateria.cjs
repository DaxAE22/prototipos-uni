// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Batería en navegador de La Burra UNI (PLAN_DEMO_SIN_FALLOS §3, solo La Burra).
// Uso: BASE=http://localhost:4862 node bateria.cjs [A|B|C|D|todo] [canal]
const fs = require("fs");
const path = require("path");
const { chromium, CAPS, SALIDA } = require("./pw.cjs");

const BASE = process.env.BASE || "http://localhost:4862";
const QUE = process.argv[2] || "todo";
const CANAL = process.argv[3] || "msedge";
const resultados = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function anotar(caso, ok, detalle = "") {
  resultados.push({ caso, ok, detalle });
  console.log(`${ok ? "PASA " : "FALLA"} | ${caso}${detalle ? " | " + detalle : ""}`);
}

async function abrir({ ancho = 1366, alto = 768, escala = 1, movil = false, sinInternet = false, lento = false } = {}) {
  const navegador = await chromium.launch({ channel: CANAL, headless: true });
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto }, deviceScaleFactor: escala,
    isMobile: movil, hasTouch: movil, locale: "es-PE",
  });
  if (sinInternet) await contexto.route(/tile\.openstreetmap\.org/, (r) => r.abort("internetdisconnected"));
  if (lento) await contexto.route(/tile\.openstreetmap\.org/, async (r) => { await espera(4000); await r.continue(); });
  const errores = [];
  const pagina = await contexto.newPage();
  vigilar(pagina, errores);
  return { navegador, contexto, pagina, errores };
}

function vigilar(pagina, errores) {
  pagina.on("console", (m) => {
    if (m.type() !== "error" && m.type() !== "warning") return;
    const donde = m.location()?.url || "";
    if (/tile\.openstreetmap/.test(donde) || /tile\.openstreetmap/.test(m.text())) return; // bloqueo intencional
    if (/Failed to load resource/.test(m.text()) && /openstreetmap/.test(donde)) return;
    // Aviso intencional de compartido (T0f) cuando el navegador bloquea el almacenamiento.
    if (/El navegador no permite guardar la demo/.test(m.text())) return;
    errores.push(`[${m.type()}] ${m.text()} @ ${donde}`);
  });
  pagina.on("pageerror", (e) => errores.push(`[pageerror] ${e.message}`));
}

async function ir(pagina, ruta) {
  await pagina.goto(BASE + ruta, { waitUntil: "domcontentloaded" });
  await pagina.waitForSelector("main", { timeout: 15000 });
  await espera(1200);
}

async function textoPagina(pagina) { return pagina.evaluate(() => document.body.innerText); }

async function revisarContenido(pagina, etiqueta) {
  const r = await pagina.evaluate(() => {
    const t = document.body.innerText;
    const prohibidos = (t.match(/\b(undefined|NaN|null)\b|\[object/g) || []);
    const desborde = document.documentElement.scrollWidth - document.documentElement.clientWidth;
    const rotulo = t.includes("SIMULACIÓN — no es GPS en vivo");
    const recuperacion = /Algo salió mal|Reiniciar demo y volver/i.test(t) && !document.querySelector("main nav");
    const dlg = document.querySelector('[role="dialog"]');
    const desbordeDialogo = dlg ? dlg.scrollWidth - dlg.clientWidth : 0;
    // Textos recortados: títulos, chips y botones cuyo contenido no cabe (excluye selectores y el mapa).
    const recortados = [...document.querySelectorAll("main h1, main h2, main h3, main button, main [data-slot=alert-title], [role=dialog] *")]
      .filter((el) => !el.closest(".leaflet-container") && !el.closest("[data-slot=select-trigger]") && el.offsetParent && el.children.length === 0)
      .filter((el) => el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 2 && getComputedStyle(el).overflow === "hidden")
      .map((el) => el.textContent.trim().slice(0, 30)).filter(Boolean);
    return { prohibidos, desborde, rotulo, recuperacion, desbordeDialogo, recortados };
  });
  const ok = r.prohibidos.length === 0 && r.desborde <= 1 && r.rotulo && r.desbordeDialogo <= 1 && r.recortados.length === 0;
  return { ok, detalle: `${etiqueta}: prohibidos=${r.prohibidos.join(",") || "0"} desborde=${r.desborde}px dialogo=${r.desbordeDialogo}px recortados=[${r.recortados.join("|")}] rotulo=${r.rotulo}` };
}

async function eta(pagina) {
  const t = await pagina.locator('[data-testid="eta-principal"]').first().innerText().catch(() => "");
  const m = t.match(/(\d+) min/);
  return { texto: t, min: m ? Number(m[1]) : t.includes("Llegando") ? 0 : null };
}

async function clicRol(pagina, rol) {
  await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: rol }).click();
  await pagina.waitForURL(new RegExp(rol === "Transporte" ? "/burra/admin/" : `/burra/${rol.toLowerCase()}/`));
  await espera(900);
}

async function reiniciarDesdeBarra(pagina) {
  await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click();
  await espera(600);
}

async function estado(pagina, esperar = true) {
  // La Burra guarda en el navegador como mucho cada 3 s (guardarCadaMs de T0d): se espera a que escriba.
  if (esperar) await espera(3300);
  return pagina.evaluate(() => {
    try { return JSON.parse(localStorage.getItem("uni-burra-v2")).state; } catch { return null; }
  });
}

// ---------- A. Guion ----------
async function guion(pagina, tag, capturar) {
  const pasos = [];
  // 1. Estudiante elige SJL y ve el bus y el ETA bajando
  await clicRol(pagina, "Estudiante");
  await pagina.getByRole("button", { name: /San Juan de Lurigancho/ }).first().click();
  await espera(500);
  const marcador = await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 03']").count();
  const e1 = await eta(pagina);
  await espera(4500);
  const e2 = await eta(pagina);
  pasos.push(["1 estudiante SJL: bus 03 visible y ETA baja", marcador === 1 && e1.min !== null && e1.min >= 5 && e1.min <= 8 && e2.min !== null && e2.min < e1.min, `marcador=${marcador} eta ${e1.texto} → ${e2.texto}`]);
  if (capturar) await pagina.screenshot({ path: path.join(CAPS, `${tag}_1_estudiante.png`) });

  // 2. Conductor reporta falla
  await clicRol(pagina, "Conductor");
  const enCurso = await pagina.getByText("Viaje en curso").count();
  await pagina.getByRole("button", { name: "Reportar falla" }).click();
  await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click();
  await espera(500);
  const okReporte = await pagina.getByText("Falla reportada — Transporte fue avisado (simulación)").count();
  const cCond = await revisarContenido(pagina, "conductor tras reporte");
  if (!cCond.ok) pasos.push(["2a conductor sin recortes", false, cCond.detalle]);
  pasos.push(["2 conductor reporta falla", enCurso >= 1 && okReporte >= 1, `viajeEnCurso=${enCurso} confirmacion=${okReporte}`]);
  if (capturar) await pagina.screenshot({ path: path.join(CAPS, `${tag}_2_conductor.png`) });

  // 3. Estudiante: 03 averiada, aviso urgente, siguiente bus
  await clicRol(pagina, "Estudiante");
  await espera(600);
  const t3 = await textoPagina(pagina);
  const toastAviso = t3.includes("Aviso recibido (simulación)");
  const siguiente = /Unidad 04 · San Juan de Lurigancho/.test(t3);
  const marcadorAveriado = await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 03'][aria-label*='Averiada']").count();
  await pagina.getByRole("tab", { name: /Avisos/ }).click();
  await espera(400);
  const t3b = await textoPagina(pagina);
  const avisoUrgente = t3b.includes("Falla en Unidad 03") && t3b.includes("Urgente");
  pasos.push(["3 estudiante ve averiada + aviso urgente + siguiente bus", toastAviso && siguiente && marcadorAveriado === 1 && avisoUrgente, `toast=${toastAviso} siguiente04=${siguiente} marcadorAveriado=${marcadorAveriado} aviso=${avisoUrgente}`]);
  if (capturar) await pagina.screenshot({ path: path.join(CAPS, `${tag}_3_avisos.png`) });
  await pagina.getByRole("tab", { name: /Mapa/ }).click();

  // 4. Transporte gestiona: En revisión, reemplazo, aviso, resuelta
  await clicRol(pagina, "Transporte");
  await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click();
  const dlg = pagina.getByRole("dialog");
  await dlg.getByRole("button", { name: "En revisión" }).click();
  await espera(600);
  await dlg.getByRole("button", { name: "Asignar reemplazo" }).click();
  await espera(600);
  const reemplazo = await dlg.getByText(/Bus de reemplazo asignado: Unidad 0[89]/).count();
  const cDlg = await revisarContenido(pagina, "diálogo gestionar");
  if (!cDlg.ok) pasos.push(["4a diálogo sin desbordes ni recortes", false, cDlg.detalle]);
  if (capturar) await pagina.screenshot({ path: path.join(CAPS, `${tag}_4_gestion.png`) });
  await dlg.getByRole("button", { name: "Marcar como Resuelta" }).click();
  await espera(600);
  await pagina.getByLabel("Título del aviso").fill("Unidad de reemplazo en camino");
  await pagina.getByLabel("Mensaje").fill("La Unidad 08 cubre el tramo de la Unidad 03 (simulación).");
  await pagina.getByRole("button", { name: "Publicar aviso" }).click();
  await espera(600);
  const sinAbiertas = await pagina.getByText("No hay incidencias abiertas").count();
  pasos.push(["4 transporte revisa, asigna reemplazo, resuelve y publica aviso", reemplazo === 1 && sinAbiertas === 1, `reemplazo=${reemplazo} sinAbiertas=${sinAbiertas}`]);

  // 5. Indicadores e historial
  const t5 = await textoPagina(pagina);
  const hist = (t5.match(/Reportar falla|Resolver incidencia|Asignar reemplazo|Publicar aviso/g) || []).length;
  const st = await estado(pagina);
  pasos.push(["5 indicadores e historial actualizados", hist >= 4 && st && st.eventos.length >= 5, `eventosHistorial=${hist} eventosEstado=${st?.eventos.length}`]);
  if (capturar) await pagina.screenshot({ path: path.join(CAPS, `${tag}_5_transporte.png`) });

  // Reiniciar demo
  await reiniciarDesdeBarra(pagina);
  const st2 = await estado(pagina);
  const limpio = st2 && st2.incidencias.filter((i) => i.estado !== "RESUELTA").length === 0 && st2.eventos.length === 1 && st2.buses.every((b) => b.estado !== "AVERIADO");
  pasos.push(["6 reiniciar demo deja la semilla", !!limpio, `eventos=${st2?.eventos.length}`]);
  return pasos;
}

async function bateriaA() {
  const vistas = [
    ["390x844", { ancho: 390, alto: 844, movil: true, escala: 2 }],
    ["1024x768", { ancho: 1024, alto: 768 }],
    ["1280x720", { ancho: 1280, alto: 720 }],
    ["1366x768", { ancho: 1366, alto: 768 }],
    ["1920x1080", { ancho: 1920, alto: 1080 }],
    ["zoom125", { ancho: Math.round(1366 / 1.25), alto: Math.round(768 / 1.25), escala: 1.25 }],
    ["zoom150", { ancho: Math.round(1366 / 1.5), alto: Math.round(768 / 1.5), escala: 1.5 }],
  ];
  for (const [nombre, op] of vistas) {
    if (process.env.VISTA && nombre !== process.env.VISTA) continue;
    const { navegador, pagina, errores } = await abrir(op);
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    let todo = true; const fallos = [];
    for (let vuelta = 1; vuelta <= 3; vuelta++) {
      try {
        const pasos = await guion(pagina, `A_${nombre}_v${vuelta}`, vuelta === 1);
        for (const [p, ok, d] of pasos) if (!ok) { todo = false; fallos.push(`v${vuelta} ${p}: ${d}`); }
      } catch (e) { todo = false; fallos.push(`v${vuelta} excepción: ${e.message.split("\n")[0]}`); }
    }
    for (const r of ["/burra/estudiante/", "/burra/conductor/", "/burra/admin/"]) {
      await ir(pagina, r);
      const c = await revisarContenido(pagina, r);
      if (!c.ok) { todo = false; fallos.push(c.detalle); }
    }
    anotar(`A guion ×3 + contenido en ${nombre}`, todo && errores.length === 0, [...fallos, ...errores].join(" || "));
    await navegador.close();
  }
}

// ---------- B. Fuera de guion ----------
async function bateriaB() {
  const { navegador, contexto, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
  const caso = async (nombre, fn) => {
    const antes = errores.length;
    try { const [ok, d] = await fn(); anotar(`B ${nombre}`, ok && errores.length === antes, [d, ...errores.slice(antes)].filter(Boolean).join(" || ")); }
    catch (e) { anotar(`B ${nombre}`, false, `excepción: ${e.message.split("\n")[0]} ${errores.slice(antes).join(" || ")}`); }
  };
  await ir(pagina, "/burra/admin/?reiniciar=1");

  await caso("doble clic y clics rápidos en simulaciones", async () => {
    await pagina.getByRole("button", { name: "Simular desvío" }).dblclick();
    await pagina.getByRole("button", { name: "Simular avería unidad 03" }).click({ clickCount: 3 });
    await espera(700);
    const st = await estado(pagina);
    const desvios = st.incidencias.filter((i) => i.tipo === "DESVIO").length;
    const averias = st.incidencias.filter((i) => i.tipo === "AVERIA" && i.estado !== "RESUELTA").length;
    // Error = un aviso emergente de tipo error (el texto de ayuda «ya está averiada» del panel es normal).
    const errorVisible = (await pagina.locator('[data-sonner-toast][data-type="error"]').count()) > 0;
    return [desvios === 1 && averias === 1 && !errorVisible, `desvios=${desvios} averias=${averias} errorVisible=${errorVisible}`];
  });

  await caso("cada botón 2-3 veces y en otro orden", async () => {
    for (const b of ["Simular retraso", "Simular retraso", "Simular cancelación", "Simular desvío", "Simular pérdida de señal", "Simular pérdida de señal", "Simular pérdida de señal"]) {
      const boton = pagina.getByRole("button", { name: new RegExp(b === "Simular pérdida de señal" ? "pérdida de señal|Restablecer señal" : b) });
      if (await boton.isEnabled()) await boton.click();
      await espera(650);
    }
    const st = await estado(pagina);
    const canceladas = st.incidencias.filter((i) => i.tipo === "CANCELACION" && i.estado !== "RESUELTA").length;
    const cancelDisabled = await pagina.getByRole("button", { name: "Simular cancelación" }).isDisabled();
    return [canceladas === 1 && cancelDisabled, `canceladas=${canceladas} botonCancelacionDeshabilitado=${cancelDisabled}`];
  });

  await caso("estudiante con ruta cancelada muestra Sin servicio", async () => {
    await clicRol(pagina, "Estudiante");
    const t = await textoPagina(pagina);
    return [t.includes("Sin servicio disponible") && t.includes("cancelada"), t.match(/Sin servicio[^\n]*/)?.[0] || ""];
  });

  await caso("resolver todo desde Transporte y volver a reportar", async () => {
    await clicRol(pagina, "Transporte");
    for (let i = 0; i < 10; i++) {
      const b = pagina.getByRole("button", { name: "Gestionar incidencia" }).first();
      if (!(await b.count())) break;
      await b.click();
      await pagina.getByRole("dialog").getByRole("button", { name: "Marcar como Resuelta" }).click();
      await espera(650);
    }
    const abiertas = (await estado(pagina)).incidencias.filter((i) => i.estado !== "RESUELTA").length;
    await clicRol(pagina, "Conductor");
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).dblclick();
    await espera(600);
    const deshab = await pagina.getByRole("button", { name: "Reportar falla" }).isDisabled();
    const errorReporte = await pagina.getByText("No se pudo registrar el reporte").count();
    return [abiertas === 0 && deshab && errorReporte === 0, `abiertasTrasResolver=${abiertas} botonDeshabilitado=${deshab} error=${errorReporte}`];
  });

  await caso("F5 en cada ruta y a mitad de flujo (diálogo abierto)", async () => {
    let ok = true; const d = [];
    for (const r of ["/burra/estudiante/", "/burra/conductor/", "/burra/admin/"]) {
      await ir(pagina, r); await pagina.reload({ waitUntil: "domcontentloaded" }); await espera(1500);
      const c = await revisarContenido(pagina, r); if (!c.ok) { ok = false; d.push(c.detalle); }
    }
    await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click();
    await pagina.reload({ waitUntil: "domcontentloaded" }); await espera(1500);
    const sigue = (await estado(pagina)).incidencias.some((i) => i.estado !== "RESUELTA");
    const dialogo = await pagina.getByRole("dialog").count();
    return [ok && sigue && dialogo === 0, `${d.join(";")} incidenciaPersiste=${sigue} dialogoTrasF5=${dialogo}`];
  });

  await caso("Atrás / Adelante del navegador", async () => {
    await ir(pagina, "/burra/estudiante/"); await clicRol(pagina, "Conductor"); await clicRol(pagina, "Transporte");
    await pagina.goBack(); await espera(1000); const u1 = pagina.url();
    await pagina.goBack(); await espera(1000); const u2 = pagina.url();
    await pagina.goForward(); await espera(1000); const u3 = pagina.url();
    const c = await revisarContenido(pagina, "tras adelante");
    return [u1.includes("conductor") && u2.includes("estudiante") && u3.includes("conductor") && c.ok, `${u1} ${u2} ${u3} ${c.detalle}`];
  });

  await caso("abrir cada ruta por su dirección (incluida la oculta)", async () => {
    const d = []; let ok = true;
    for (const r of ["/burra/", "/burra/estudiante/", "/burra/conductor/", "/burra/admin/", "/burra/admin/indicadores/"]) {
      await ir(pagina, r); await espera(800);
      const url = pagina.url(); const t = await textoPagina(pagina);
      const enConstruccion = /construcci[oó]n/i.test(t);
      if (enConstruccion) ok = false;
      d.push(`${r}→${url.replace(BASE, "")}`);
    }
    return [ok, d.join(" ")];
  });

  await caso("Reiniciar demo con diálogo abierto (Escape y ?reiniciar=1)", async () => {
    await ir(pagina, "/burra/conductor/");
    await pagina.getByRole("button", { name: "Reportar falla" }).click().catch(() => {});
    await pagina.keyboard.press("Escape"); await espera(300);
    await reiniciarDesdeBarra(pagina);
    await ir(pagina, "/burra/admin/");
    await pagina.getByRole("button", { name: "Simular avería unidad 03" }).click(); await espera(600);
    await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click(); await espera(300);
    await ir(pagina, "/burra/admin/?reiniciar=1"); await espera(800);
    const st = await estado(pagina);
    const dialogo = await pagina.getByRole("dialog").count();
    // Tras reiniciar, una avería nueva no debe abrir sola el diálogo
    await pagina.getByRole("button", { name: "Simular avería unidad 03" }).click(); await espera(600);
    const dialogo2 = await pagina.getByRole("dialog").count();
    return [st.eventos.length === 1 && dialogo === 0 && dialogo2 === 0, `eventos=${st.eventos.length} dialogo=${dialogo} dialogoSolo=${dialogo2}`];
  });

  await caso("pausar, reanudar y cambiar velocidad repetidamente", async () => {
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    for (let i = 0; i < 6; i++) {
      await pagina.getByRole("button", { name: /^(Pausar|Reproducir)$/ }).first().click();
      await pagina.getByRole("button", { name: i % 2 ? "Normal" : "Rápido" }).first().click();
    }
    await pagina.getByRole("button", { name: "Pausar" }).first().click().catch(() => {});
    const r1 = (await estado(pagina)).reloj; const r2 = (await estado(pagina)).reloj;
    await pagina.getByRole("button", { name: "Reproducir" }).first().click();
    await pagina.getByRole("button", { name: "Rápido" }).first().click();
    // Tras una acción explícita el guardado es inmediato (volcarPendientes) y el siguiente
    // guardado del tic llega hasta ~4 s después: se espera un poco más que los 3,3 s.
    await espera(1500);
    const r3 = (await estado(pagina)).reloj;
    return [r1 === r2 && r3 - r2 >= 60, `pausado ${r1}=${r2}; rápido avanza ${r3 - r2}s`];
  });

  await caso("10 minutos de simulación: los buses dan la vuelta", async () => {
    // Rápido = 60 s de demo por segundo real. 10 min reales ≈ 10 h de demo; se corre 90 s reales
    // (90 min de demo ≈ 43 km) para que todas las unidades den la vuelta completa.
    await ir(pagina, "/burra/admin/?reiniciar=1");
    await pagina.getByRole("button", { name: "Rápido" }).first().click();
    const inicio = await estado(pagina);
    let dio = new Set(); let previo = Object.fromEntries(inicio.buses.map((b) => [b.id, b.avance]));
    for (let i = 0; i < 18; i++) {
      await espera(5000);
      const st = await estado(pagina);
      for (const b of st.buses) { if (b.avance < previo[b.id]) dio.add(b.id); previo[b.id] = b.avance; }
      const malos = st.buses.filter((b) => !Number.isFinite(b.avance) || b.avance < 0);
      if (malos.length || !Number.isFinite(st.reloj)) return [false, "valores no finitos"];
    }
    const t = await textoPagina(pagina);
    const c = await revisarContenido(pagina, "tras 90 s en rápido");
    return [dio.size >= 5 && c.ok && !/NaN/.test(t), `buses que dieron la vuelta=${[...dio].join(",")} ${c.detalle}`];
  });

  await caso("perder y recuperar señal (unidad 03)", async () => {
    await ir(pagina, "/burra/admin/?reiniciar=1");
    await pagina.getByRole("button", { name: "Simular pérdida de señal" }).click(); await espera(700);
    const sin = await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 03'][aria-label*='Sin señal']").count();
    await pagina.getByRole("button", { name: /Restablecer señal/ }).click(); await espera(1500);
    const con = await pagina.locator(".burra-marcador-bus[aria-label*='Unidad 03'][aria-label*='En ruta']").count();
    return [sin === 1 && con === 1, `sinSeñal=${sin} recuperada=${con}`];
  });

  await caso("cuatro rutas y todos los paraderos", async () => {
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const d = []; let ok = true;
    for (const ruta of ["Carabayllo", "Villa El Salvador", "San Juan de Lurigancho", "Puente Piedra"]) {
      await pagina.getByRole("button", { name: new RegExp(ruta) }).first().click(); await espera(400);
      await pagina.getByRole("tab", { name: /Horarios/ }).click(); await espera(300);
      const paraderos = pagina.locator("ol li button");
      const n = await paraderos.count();
      for (let i = 0; i < n; i++) {
        await pagina.getByRole("tab", { name: /Horarios/ }).click();
        await pagina.locator("ol li button").nth(i).click(); await espera(250);
        const e = await eta(pagina);
        if (!e.texto || /undefined|NaN/.test(e.texto)) { ok = false; d.push(`${ruta}#${i}: «${e.texto}»`); }
      }
      d.push(`${ruta}: ${n} paraderos`);
    }
    const c = await revisarContenido(pagina, "rutas"); if (!c.ok) ok = false;
    return [ok, d.join("; ")];
  });

  await caso("cambiar el tamaño de la ventana con el mapa abierto", async () => {
    await ir(pagina, "/burra/admin/");
    for (const [w, h] of [[390, 844], [1920, 1080], [1024, 768], [1366, 768]]) { await pagina.setViewportSize({ width: w, height: h }); await espera(500); }
    const mapa = await pagina.locator(".burra-mapa .leaflet-container").boundingBox();
    const c = await revisarContenido(pagina, "tras redimensionar");
    return [mapa && mapa.width > 300 && c.ok, `mapa ${Math.round(mapa?.width)}×${Math.round(mapa?.height)} ${c.detalle}`];
  });

  await caso("cambiar de rol a mitad de flujo (diálogo de conductor abierto)", async () => {
    await ir(pagina, "/burra/conductor/?reiniciar=1");
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.keyboard.press("Escape");
    await clicRol(pagina, "Estudiante");
    const st = await estado(pagina);
    return [st.incidencias.filter((i) => i.estado !== "RESUELTA").length === 0, "cancelar no reporta"];
  });

  await caso("pestaña en segundo plano 2 min (simulado con visibilidad oculta)", async () => {
    await ir(pagina, "/burra/estudiante/");
    const otra = await contexto.newPage(); vigilar(otra, errores);
    await otra.goto("about:blank"); await espera(120000);
    await pagina.bringToFront(); await espera(1500);
    const c = await revisarContenido(pagina, "tras 2 min"); await otra.close();
    const e = await eta(pagina);
    return [c.ok && e.texto.length > 0, `${c.detalle} eta=${e.texto}`];
  });

  await navegador.close();
}

// ---------- C. Entorno ----------
async function bateriaC() {
  for (const [nombre, op] of [["sin internet", { sinInternet: true }], ["red lenta (teselas a 4 s)", { lento: true }]]) {
    for (const [v, tam] of [["390", { ancho: 390, alto: 844, movil: true, escala: 2 }], ["1366", { ancho: 1366, alto: 768 }]]) {
      const { navegador, pagina, errores } = await abrir({ ...op, ...tam });
      await ir(pagina, "/burra/estudiante/?reiniciar=1");
      await espera(op.lento ? 800 : 2500);
      const trazado = await pagina.locator(".burra-mapa path.leaflet-interactive").count();
      const buses = await pagina.locator(".burra-marcador-bus").count();
      const e = await eta(pagina);
      const tarjeta = await pagina.getByText("Mi próximo bus").count();
      const aviso = await pagina.getByText("Mapa base no disponible sin conexión").count();
      await pagina.screenshot({ path: path.join(CAPS, `C_${nombre.split(" ")[0]}_${v}_estudiante.png`) });
      await ir(pagina, "/burra/admin/"); await espera(op.lento ? 800 : 2500);
      const busesAdmin = await pagina.locator(".burra-marcador-bus").count();
      await pagina.screenshot({ path: path.join(CAPS, `C_${nombre.split(" ")[0]}_${v}_admin.png`) });
      const ok = trazado > 0 && buses >= 1 && e.min !== null && tarjeta === 1 && busesAdmin === 9 && (op.sinInternet ? aviso === 1 : true);
      anotar(`C ${nombre} ${v}`, ok && errores.length === 0, `trazado=${trazado} buses=${buses} busesAdmin=${busesAdmin} eta=${e.texto} avisoSinConexion=${aviso} ${errores.join(" || ")}`);
      await navegador.close();
    }
  }
  // Datos guardados viejos, corruptos o raros
  const casos = [
    ["JSON corrupto", "{esto no es json"],
    ["versión anterior", JSON.stringify({ state: { reloj: 1 }, version: 1 })],
    ["objeto vacío", JSON.stringify({ state: {}, version: 2 })],
    ["ruta desconocida en preferencias", "__RUTA__"],
    ["texto vacío", ""],
  ];
  for (const [nombre, valor] of casos) {
    const { navegador, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    await espera(3500); // la escritura al navegador está espaciada cada 3 s
    await pagina.evaluate((v) => {
      if (v === "__RUTA__") {
        const g = JSON.parse(localStorage.getItem("uni-burra-v2"));
        g.state.preferencias.rutaId = "ruta-inexistente"; g.state.preferencias.paraderoId = "x";
        localStorage.setItem("uni-burra-v2", JSON.stringify(g));
      } else localStorage.setItem("uni-burra-v2", v);
    }, valor);
    let ok = true; const d = [];
    for (const r of ["/burra/estudiante/", "/burra/conductor/", "/burra/admin/"]) {
      await ir(pagina, r); await espera(800);
      const c = await revisarContenido(pagina, r);
      const vacia = (await textoPagina(pagina)).trim().length < 50;
      if (!c.ok || vacia) { ok = false; d.push(c.detalle); }
    }
    anotar(`C datos guardados: ${nombre}`, ok && errores.length === 0, [...d, ...errores].join(" || "));
    await navegador.close();
  }
  // Modo privado / sin almacenamiento
  {
    const { navegador, contexto, pagina, errores } = await abrir();
    await contexto.addInitScript(() => {
      const lanzar = () => { throw new DOMException("bloqueado", "SecurityError"); };
      Object.defineProperty(window, "localStorage", { get: lanzar, configurable: true });
    });
    await ir(pagina, "/burra/estudiante/");
    await pagina.reload(); await espera(1500);
    const e = await eta(pagina);
    await clicRol(pagina, "Conductor");
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click();
    await espera(500);
    const ok = (await pagina.getByText("Falla reportada — Transporte fue avisado (simulación)").count()) >= 1;
    anotar("C navegador sin almacenamiento (modo privado estricto)", ok && e.min !== null && errores.length === 0, `eta=${e.texto} ${errores.join(" || ")}`);
    await navegador.close();
  }
  // Dos ventanas a la vez
  {
    const { navegador, contexto, pagina, errores } = await abrir();
    await ir(pagina, "/burra/estudiante/?reiniciar=1");
    const otra = await contexto.newPage(); vigilar(otra, errores);
    await otra.goto(BASE + "/burra/admin/"); await espera(1500);
    await otra.getByRole("button", { name: "Simular avería unidad 03" }).click(); await espera(800);
    await pagina.bringToFront(); await espera(3000);
    await clicRol(pagina, "Transporte"); await espera(800);
    const c1 = await revisarContenido(pagina, "ventana 1"); const c2 = await revisarContenido(otra, "ventana 2");
    anotar("C dos ventanas a la vez", c1.ok && c2.ok && errores.length === 0, `${c1.detalle}; ${c2.detalle} ${errores.join(" || ")}`);
    await navegador.close();
  }
}

// ---------- D. Contenido (volcado de textos para revisión ortográfica) ----------
async function bateriaD() {
  const { navegador, pagina, errores } = await abrir({ ancho: 1366, alto: 768 });
  const volcado = [];
  await ir(pagina, "/burra/estudiante/?reiniciar=1");
  for (const tab of ["Mapa", "Horarios", "Avisos"]) {
    await pagina.getByRole("tab", { name: new RegExp(tab) }).click(); await espera(300);
    volcado.push(`=== estudiante/${tab}\n${await textoPagina(pagina)}`);
  }
  await pagina.getByRole("tab", { name: /Mapa/ }).click();
  await pagina.locator(".burra-marcador-bus").first().click({ force: true }); await espera(300);
  volcado.push(`=== ficha bus\n${await textoPagina(pagina)}`);
  await clicRol(pagina, "Conductor");
  volcado.push(`=== conductor\n${await textoPagina(pagina)}`);
  await pagina.getByRole("button", { name: "Reportar falla" }).click();
  volcado.push(`=== conductor dialogo\n${await pagina.getByRole("dialog").innerText()}`);
  await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click(); await espera(500);
  volcado.push(`=== conductor tras reporte\n${await textoPagina(pagina)}`);
  await clicRol(pagina, "Transporte");
  volcado.push(`=== transporte\n${await textoPagina(pagina)}`);
  await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click();
  volcado.push(`=== gestionar\n${await pagina.getByRole("dialog").innerText()}`);
  fs.writeFileSync(path.join(SALIDA, "textos_burra.txt"), volcado.join("\n\n"));
  const c = await revisarContenido(pagina, "transporte");
  anotar("D volcado de textos (revisión manual en textos_burra.txt)", c.ok && errores.length === 0, `${c.detalle} ${errores.join(" || ")}`);
  await navegador.close();
}

(async () => {
  if (QUE === "A" || QUE === "todo") await bateriaA();
  if (QUE === "B" || QUE === "todo") await bateriaB();
  if (QUE === "C" || QUE === "todo") await bateriaC();
  if (QUE === "D" || QUE === "todo") await bateriaD();
  fs.writeFileSync(path.join(SALIDA, `resultados_${QUE}_${CANAL}.json`), JSON.stringify(resultados, null, 1));
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos · PASA ${resultados.length - f} · FALLA ${f}`);
})();
