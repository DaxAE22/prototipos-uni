// Capturas finales (V1; pantallas de V2 con las observaciones de Erick): todas las pantallas visibles a 1366×768
// y las del estudiante a 390×844, en el estado del guion (docs/GUION_DEMO.md). Sin ventana (headless).
// Uso: [CANAL=msedge|chrome] node capturas_finales.cjs <base> [carpetaSalida=esta carpeta]
const path = require("path");
let pw;
for (const c of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"].filter(Boolean)) {
  try { pw = require(c); break; } catch {}
}
const { chromium } = pw;
const BASE = (process.argv[2] || "http://127.0.0.1:4723").replace(/\/$/, "");
const SALIDA = process.argv[3] || __dirname;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const errores = [];

async function rol(p, nombre) {
  await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: nombre, exact: true }).click();
  await p.waitForLoadState("networkidle").catch(() => {});
}
async function foto(p, nombre) {
  await espera(700);
  await p.screenshot({ path: path.join(SALIDA, nombre + ".png") });
  console.log("captura", nombre);
}

(async () => {
  const nav = await chromium.launch({ channel: process.env.CANAL || "msedge" });
  for (const [ancho, alto, sufijo, movil] of [[1366, 768, "1366", false], [390, 844, "390", true]]) {
    const ctx = await nav.newContext({ viewport: { width: ancho, height: alto }, deviceScaleFactor: movil ? 2 : 1, isMobile: movil, hasTouch: movil, locale: "es-PE" });
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error" && !/no-existe/.test(m.location().url || "")) errores.push(m.text() + " @ " + (m.location().url || "")); });
    p.on("pageerror", (e) => errores.push(e.message));
    // --- Comedor
    await p.goto(BASE + "/comedor/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await foto(p, `comedor_estudiante_inicio_${sufijo}`);
    await p.getByRole("button", { name: "Reservar ración", exact: true }).click();
    await p.getByRole("button", { name: "Continuar al turno", exact: true }).click();
    await foto(p, `comedor_estudiante_turnos_${sufijo}`);
    await p.getByRole("button", { name: "Revisar resumen", exact: true }).click();
    await p.getByRole("button", { name: "Confirmar reserva", exact: true }).click();
    await p.getByText("Mi reserva (activa)").first().waitFor();
    await p.getByText("Reserva confirmada", { exact: true }).first().waitFor({ state: "hidden", timeout: 10000 }).catch(() => {});
    await p.evaluate(() => window.scrollTo(0, 0));
    await foto(p, `comedor_estudiante_reserva_${sufijo}`);
    if (!movil) {
      await p.goto(BASE + "/", { waitUntil: "networkidle" });
      await foto(p, "portada_1366");
      await p.goto(BASE + "/no-existe/", { waitUntil: "networkidle" });
      await foto(p, "pagina_404_1366");
      await p.goto(BASE + "/comedor/estudiante/", { waitUntil: "networkidle" });
      await rol(p, "Operador");
      const campo = p.getByLabel("Pasa el carnet o escribe el código");
      await campo.fill("20260001B");
      await p.getByRole("button", { name: "Validar ingreso", exact: true }).click();
      await p.getByText("VÁLIDA", { exact: true }).first().waitFor();
      await foto(p, "comedor_operador_valida_1366");
      await espera(1000);
      await campo.fill("20260001B");
      await p.getByRole("button", { name: "Validar ingreso", exact: true }).click();
      await p.getByText("YA UTILIZADA", { exact: true }).first().waitFor();
      await foto(p, "comedor_operador_ya_utilizada_1366");
      await rol(p, "Administrador");
      await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
      await foto(p, "comedor_admin_centro_1366");
      // «Bitácora reciente» abierta (desde D2-2 ya empieza abierta; solo se abre si estuviera cerrada) y «Modalidad» a la vista.
      { const b = p.getByRole("button", { name: /Bitácora reciente/ }); if ((await b.getAttribute("aria-expanded")) !== "true") await b.click(); }
      await p.getByRole("heading", { name: "Modalidad", exact: true }).scrollIntoViewIfNeeded();
      await foto(p, "comedor_admin_modalidad_bitacora_1366");
      await p.evaluate(() => window.scrollTo(0, 0));
      await p.getByRole("button", { name: "Simular vencimiento", exact: true }).click();
      await p.getByText(/vencida: 1 ración liberada/).first().waitFor();
      await foto(p, "comedor_admin_vencimiento_1366");
      await rol(p, "Estudiante");
      await p.getByText("Raciones liberadas (simulado)").first().waitFor();
      await foto(p, "comedor_estudiante_liberadas_1366");
      await rol(p, "Administrador");
      await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
      for (const [enlace, nombre] of [["Servicios y cupos", "cupos"], ["Analítica", "analitica"]]) {
        await p.getByRole("link", { name: enlace, exact: true }).first().click();
        await p.waitForLoadState("networkidle").catch(() => {});
        await foto(p, `comedor_admin_${nombre}_1366`);
        if (nombre === "cupos") {
          await p.getByRole("button", { name: "Editar almuerzo de hoy", exact: true }).click();
          await p.getByText("Servicio a editar", { exact: true }).waitFor();
          await foto(p, "comedor_admin_cupos_editar_1366");
          await p.keyboard.press("Escape");
          await p.getByRole("dialog").waitFor({ state: "hidden" });
        }
      }
      // Confirmación del reinicio (icono de la barra superior).
      await p.getByRole("button", { name: "Reiniciar demo", exact: true }).first().click();
      await p.getByRole("dialog").getByRole("button", { name: "Reiniciar ahora", exact: true }).waitFor();
      await foto(p, "comedor_reiniciar_confirmar_1366");
      await p.getByRole("dialog").getByRole("button", { name: "Reiniciar ahora", exact: true }).click();
      await p.getByText("Demo reiniciada", { exact: true }).first().waitFor();
    }
    // --- La Burra
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await espera(5000);
    await p.getByRole("button", { name: "Pausar", exact: true }).click();
    await foto(p, `burra_estudiante_inicio_${sufijo}`);
    // Ventana de la unidad sobre el bus.
    await p.locator(".burra-marcador-bus[data-bus-id='u03']").first().click();
    await p.locator("[data-ventana-bus='u03']").waitFor();
    await foto(p, `burra_estudiante_ventana_bus_${sufijo}`);
    await p.getByRole("button", { name: "Cerrar ventana de Unidad 03", exact: true }).click();
    if (!movil) {
      await rol(p, "Conductor");
      await foto(p, "burra_conductor_1366");
      await p.getByRole("button", { name: "Reportar falla", exact: true }).click();
      await p.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click();
      await foto(p, "burra_conductor_falla_1366");
      await rol(p, "Estudiante");
      // Campana en 2 y notificación persistente; la campana abre «Avisos».
      await p.locator("[data-aviso-nuevo]").first().waitFor();
      await foto(p, "burra_estudiante_notificacion_1366");
      await p.locator("[data-contador-avisos]").first().click();
      await foto(p, "burra_estudiante_avisos_1366");
      await rol(p, "Transporte");
      await p.getByRole("heading", { name: "Centro de control" }).first().waitFor();
      await espera(1500);
      await foto(p, "burra_admin_centro_1366");
      await p.getByRole("link", { name: "Indicadores", exact: true }).first().click();
      await p.waitForLoadState("networkidle").catch(() => {});
      await foto(p, "burra_admin_indicadores_1366");
      // Ensayo opcional del guion: cancelar Carabayllo (ruta roja discontinua) y reiniciar.
      await p.goto(BASE + "/burra/admin/?reiniciar=1", { waitUntil: "networkidle" });
      await p.locator("#sim-ruta-objetivo").click();
      await p.getByRole("option", { name: "Carabayllo", exact: true }).click();
      await p.getByRole("button", { name: /Simular cancelación/ }).click();
      await p.getByText("Ruta Carabayllo marcada sin servicio").first().waitFor();
      await espera(1000);
      await foto(p, "burra_admin_cancelacion_1366");
    } else {
      await p.getByRole("tab", { name: /Avisos/ }).click();
      await foto(p, "burra_estudiante_avisos_390");
    }
    await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await p.goto(BASE + "/comedor/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
    await ctx.close();
  }
  await nav.close();
  console.log(errores.length ? "Consola: " + errores.join(" | ") : "Sin errores de consola");
  process.exitCode = errores.length ? 1 : 0;
})();
