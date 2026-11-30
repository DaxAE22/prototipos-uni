// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Batería de la pantalla de indicadores (T6). Uso: BASE=http://localhost:4868 node t6.cjs [canal] [minutos]
const fs = require("fs");
const path = require("path");
const { chromium, CAPS, SALIDA } = require("./pw.cjs");
const BASE = process.env.BASE || "http://localhost:4868";
const CANAL = process.argv[2] || "msedge";
const MINUTOS = Number(process.argv[3] || 5);
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const resultados = [];
const anotar = (c, ok, d = "") => { resultados.push({ c, ok, d }); console.log(`${ok ? "PASA " : "FALLA"} | ${c}${d ? " | " + d : ""}`); };
const RUTA = "/burra/admin/indicadores/";

async function abrir(ancho, alto, movil = false) {
  const navegador = await chromium.launch({ channel: CANAL, headless: true });
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, isMobile: movil, hasTouch: movil, deviceScaleFactor: movil ? 2 : 1, locale: "es-PE" });
  await contexto.addInitScript(() => {
    const activos = new Map(); const si = window.setInterval.bind(window), ci = window.clearInterval.bind(window);
    window.setInterval = (fn, ms, ...a) => { const id = si(fn, ms, ...a); activos.set(id, ms); return id; };
    window.clearInterval = (id) => { activos.delete(id); return ci(id); };
    window.__intervalos1s = () => [...activos.values()].filter((ms) => ms === 1000).length;
  });
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on("console", (m) => { if ((m.type() === "error" || m.type() === "warning") && !/openstreetmap/.test(m.text() + (m.location()?.url || ""))) errores.push(`[${m.type()}] ${m.text()}`); });
  pagina.on("pageerror", (e) => errores.push(`[pageerror] ${e.message}`));
  return { navegador, contexto, pagina, errores };
}
async function ir(p, r) { await p.goto(BASE + r, { waitUntil: "domcontentloaded" }); await p.waitForSelector("main"); await espera(1500); }
async function revisar(p) {
  return p.evaluate(() => {
    const t = document.body.innerText;
    const main = document.querySelector("main");
    const recortados = [...document.querySelectorAll("main h1, main h2, main h3, main button, main li span, main p")]
      .filter((el) => el.offsetParent && el.children.length === 0 && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).textOverflow !== "ellipsis")
      .map((el) => el.textContent.trim().slice(0, 30));
    const truncados = [...document.querySelectorAll("main .truncate")].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent.trim().slice(0, 30));
    return {
      prohibidos: (t.match(/\b(undefined|NaN|null|Infinity)\b|\[object/g) || []),
      desborde: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      sello: (t.match(/Indicadores simulados/g) || []).length,
      rotulo: t.includes("SIMULACIÓN"),
      graficos: document.querySelectorAll("main .recharts-surface").length,
      barras: document.querySelectorAll("main .recharts-bar-rectangle").length,
      recuperacion: /Algo salió mal/i.test(t),
      hora: (t.match(/Reloj simulado (\d\d:\d\d)/) || [])[1] || null,
      recortados, truncados,
      vacio: !main || main.innerText.trim().length < 100,
      enlace: !!document.querySelector('a[href*="/burra/admin/indicadores"]'),
    };
  });
}
const okContenido = (r) => r.prohibidos.length === 0 && r.desborde <= 1 && r.sello >= 4 && r.graficos >= 2 && !r.recuperacion && !r.vacio && r.recortados.length === 0;
const det = (r) => `prohibidos=${r.prohibidos.join(",") || 0} desborde=${r.desborde} sellos=${r.sello} rotulo=${r.rotulo} graficos=${r.graficos} barras=${r.barras} hora=${r.hora} recortados=[${r.recortados.join("|")}] truncados=[${r.truncados.join("|")}] enlaceNav=${r.enlace}`;

(async () => {
  for (const [v, a, h, m] of [["1366x768", 1366, 768, false], ["390x844", 390, 844, true]]) {
    const { navegador, contexto, pagina, errores } = await abrir(a, h, m);
    await ir(pagina, RUTA + "?reiniciar=1");
    const r0 = await revisar(pagina);
    await pagina.screenshot({ path: path.join(CAPS, `T6_${v}_${CANAL}.png`), fullPage: true });
    anotar(`T6 ${v} carga`, okContenido(r0) && errores.length === 0, det(r0) + " " + errores.join(" || "));

    // Fallas y simulaciones en el Centro de control (misma pestaña) y vuelta por el menú lateral.
    await pagina.getByRole("link", { name: "Centro de control" }).first().click(); await pagina.waitForURL(/\/burra\/admin\/$/); await espera(1000);
    for (const b of ["Simular avería unidad 03", /Simular retraso/, "Simular desvío", "Simular cancelación", /Simular pérdida de señal/]) {
      const boton = pagina.getByRole("button", { name: b });
      if (await boton.isEnabled()) await boton.click();
      await espera(700);
    }
    await pagina.getByRole("link", { name: "Indicadores" }).first().click(); await pagina.waitForURL(/indicadores/); await espera(1200);
    const r1 = await revisar(pagina);
    const t1 = await pagina.evaluate(() => document.body.innerText);
    const abiertas = Number((t1.match(/Incidencias abiertas\s*\n\s*Indicadores simulados\s*\n\s*(\d+)/) || [])[1]);
    anotar(`T6 ${v} tras fallas y simulaciones`, okContenido(r1) && abiertas >= 3 && errores.length === 0, `incidenciasAbiertas=${abiertas} ` + det(r1) + " " + errores.join(" || "));
    await pagina.screenshot({ path: path.join(CAPS, `T6_${v}_simulaciones_${CANAL}.png`), fullPage: true });

    // F5 y reinicio
    await pagina.reload(); await pagina.waitForSelector("main"); await espera(1500);
    const r2 = await revisar(pagina);
    await pagina.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1200);
    const r3 = await revisar(pagina);
    const t3 = await pagina.evaluate(() => document.body.innerText);
    const abiertas3 = Number((t3.match(/Incidencias abiertas\s*\n\s*Indicadores simulados\s*\n\s*(\d+)/) || [])[1]);
    anotar(`T6 ${v} F5 y Reiniciar demo`, okContenido(r2) && okContenido(r3) && abiertas3 === 0 && errores.length === 0, `trasF5: ${det(r2)} · trasReinicio abiertas=${abiertas3} ${det(r3)} ${errores.join(" || ")}`);

    // Reloj corriendo (solo en escritorio: MINUTOS min; en celular 1 min)
    const dur = (v === "1366x768" ? MINUTOS : 1) * 60000;
    await pagina.getByRole("button", { name: "Rápido" }).first().click();
    const timers = await pagina.evaluate(() => window.__intervalos1s());
    const t0 = Date.now(); let malos = 0, muestras = 0, horaPrev = null, avanza = 0;
    while (Date.now() - t0 < dur) {
      await espera(20000); muestras++;
      const r = await revisar(pagina);
      if (!okContenido(r)) { malos++; console.log("  muestra mala", det(r)); }
      if (r.hora && r.hora !== horaPrev) avanza++;
      horaPrev = r.hora;
    }
    anotar(`T6 ${v} reloj corriendo ${dur / 60000} min`, malos === 0 && timers === 1 && avanza >= muestras - 1 && errores.length === 0, `muestras=${muestras} malas=${malos} horaAvanzo=${avanza} intervalos1s=${timers} ${errores.join(" || ")}`);
    await navegador.close();
  }
  fs.writeFileSync(path.join(SALIDA, `resultados_T6_${CANAL}.json`), JSON.stringify(resultados, null, 1));
  const f = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos · PASA ${resultados.length - f} · FALLA ${f}`);
})();
