// Batería de navegador del Comedor UNI (A1-C, ampliada en A1-C2; navegador elegible en V1).
// Uso: [CANAL=msedge|chrome] [SOLO=P1|O1C|O1C2] node bateria_comedor.cjs <base> <carpetaCapturas> <salida.json>
//   CANAL: navegador instalado que maneja Playwright (msedge = Edge, chrome = Google Chrome).
//          Sin CANAL se usa el Chromium propio de Playwright (CHROME, más abajo).
//   PLAYWRIGHT: ruta al paquete playwright si no está instalado en el proyecto.
const { chromium } = (() => {
  for (const p of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"]) {
    if (!p) continue;
    try { return require(p); } catch { /* siguiente */ }
  }
  throw new Error("No se encuentra playwright: define PLAYWRIGHT con la ruta del paquete");
})();
const fs = require("fs");
const path = require("path");

const BASE = process.argv[2] || "http://127.0.0.1:4807";
const CAPTURAS = process.argv[3];
const SALIDA = process.argv[4];
const CHROME = "C:/Users/cesar/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe";
const CARNET_DEMO = "20260128J";
const resultados = [];
let erroresConsola = [];
const avisosFuente = new Set();

function registrar(grupo, caso, ok, detalle = "") {
  resultados.push({ grupo, caso, ok, detalle });
  console.log(`${ok ? "PASA " : "FALLA"} [${grupo}] ${caso}${detalle ? " — " + detalle : ""}`);
}
// Índice del último mensaje de consola ya atribuido a un caso: lo que aparece entre casos cuenta en el siguiente.
let revisadosConsola = 0;
async function caso(grupo, nombre, fn) {
  const antes = revisadosConsola;
  try {
    const det = await fn();
    const nuevos = erroresConsola.slice(antes);
    revisadosConsola = erroresConsola.length;
    if (nuevos.length) registrar(grupo, nombre, false, "consola: " + nuevos.join(" | ").slice(0, 300));
    else registrar(grupo, nombre, true, typeof det === "string" ? det : "");
  } catch (e) {
    revisadosConsola = erroresConsola.length;
    registrar(grupo, nombre, false, String(e.message || e).split("\n")[0].slice(0, 300));
  }
}
let sinRed = false;
let cortesRed = 0;
function vigilar(page) {
  page.on("console", (m) => {
    // Todo aviso o error de consola es falla visible del caso; las precargas no usadas se anotan además
    // en el resumen final (avisosFuente) para saber qué recurso las provoca.
    if (/preloaded using link preload but not used/.test(m.text())) avisosFuente.add(m.text().split(" was ")[0]);
    // Con la red cortada a propósito, Chromium anota cada precarga que no pudo bajar: no es falla de la app.
    if (sinRed && /ERR_INTERNET_DISCONNECTED/.test(m.text())) { cortesRed += 1; return; }
    if (m.type() === "error" || m.type() === "warning") erroresConsola.push(`${m.type()}: ${m.text()}`);
  });
  page.on("pageerror", (e) => erroresConsola.push("pageerror: " + e.message));
}
async function sinBasura(page) {
  const t = await page.locator("body").innerText();
  if (/\bundefined\b|\bNaN\b|\[object Object\]/.test(t)) throw new Error("texto basura en pantalla");
}
async function estado(page) {
  return page.evaluate(() => {
    const crudo = localStorage.getItem("uni-comedor-v2");
    return crudo ? JSON.parse(crudo).state : { reservas: [], entregas: [], semilla: true };
  });
}
const enAlmuerzo = (s, est) => s.reservas.filter((r) => r.servicioId === "hoy-almuerzo" && (!est || r.estado === est));
async function indicador(page, nombre) {
  const sec = page.getByLabel("Indicadores del servicio");
  const tarjeta = sec.locator("> *").filter({ hasText: nombre }).first();
  const t = await tarjeta.innerText();
  const m = t.replace(/\s+/g, " ").match(/(\d[\d\s]*)/g);
  return t;
}
async function irA(page, ruta) {
  await page.goto(BASE + ruta, { waitUntil: "networkidle" });
}
async function reiniciar(page) {
  // O1-C (G): el único «Reiniciar demo» del Comedor es el icono de la barra superior y pide confirmación.
  await page.getByRole("button", { name: /reiniciar demo/i }).first().click();
  await page.getByRole("dialog", { name: "Reiniciar la demo" }).getByRole("button", { name: "Reiniciar ahora" }).click();
  await page.waitForTimeout(300);
}
/** O1-C (I, J): abre la ventana de edición desde «Editar» de la tabla y devuelve la ventana. */
async function abrirEdicion(page, servicio = "almuerzo de hoy") {
  await page.getByRole("button", { name: new RegExp(`^editar ${servicio}$`, "i") }).click();
  const d = page.getByRole("dialog", { name: new RegExp(`^editar ${servicio}$`, "i") });
  await d.waitFor();
  return d;
}
/** Cierra con Escape la ventana de edición (y cualquier diálogo abierto encima). */
async function cerrarEdicion(page) {
  for (let i = 0; i < 3 && (await page.getByRole("dialog").count()) > 0; i++) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
  }
}
/** O1-C (H, K): abre un desplegable cerrado («Bitácora reciente», «Registro de cambios», nutrición). */
async function desplegar(page, nombre) {
  const b = page.getByRole("button", { name: nombre }).first();
  if ((await b.getAttribute("aria-expanded")) !== "true") await b.click();
}
async function foco(page) {
  return page.evaluate(() => document.activeElement && document.activeElement.id);
}
async function esperarCarnet(page) {
  await page.waitForTimeout(450); // margen de rebote del lector (400 ms)
}
async function captura(page, nombre) {
  if (!CAPTURAS) return;
  // Los avisos breves (toasts) tapan la barra superior: se espera a que se vayan.
  await page.waitForFunction(() => !document.querySelector("[data-sonner-toast]"), null, { timeout: 8000 }).catch(() => {});
  await page.screenshot({ path: path.join(CAPTURAS, nombre), fullPage: true });
}

async function recorrido(ctx, n, capturar) {
  const g = `Guion ${n}`;
  const page = await ctx.newPage();
  vigilar(page);
  await caso(g, "Estudiante ve menú y disponibles (60)", async () => {
    await irA(page, "/comedor/estudiante/");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    const t = await page.locator("body").innerText();
    if (!/\b60\b/.test(t)) throw new Error("no se ve 60");
    await sinBasura(page);
    if (capturar) await captura(page, "estudiante_menu.png");
  });
  await caso(g, "Reserva (modalidad y turno) con doble clic en Confirmar: una sola reserva", async () => {
    const s0 = await estado(page);
    const antes = s0.semilla ? null : enAlmuerzo(s0).length;
    await page.getByRole("button", { name: /reservar ración/i }).click();
    await page.getByRole("radiogroup", { name: /modalidad/i }).getByRole("radio").first().click();
    await page.getByRole("button", { name: /continuar al turno/i }).click();
    await page.getByRole("radio", { name: /12:30 – 13:00/ }).click();
    await page.getByRole("button", { name: /revisar resumen/i }).click();
    await page.getByRole("button", { name: /confirmar reserva/i }).dblclick();
    await page.getByText(/tu carnet queda habilitado/i).waitFor();
    const despues = enAlmuerzo(await estado(page)).length;
    const propias = (await estado(page)).reservas.filter((r) => r.beneficiario === "20260001B" && r.servicioId === "hoy-almuerzo");
    if (propias.length !== 1 || (antes !== null && despues !== antes + 1)) throw new Error(`reservas ${antes}→${despues}, propias ${propias.length}`);
    await sinBasura(page);
  });
  await caso(g, "QR y código de barras se pintan (trazo oscuro, no vacío)", async () => {
    const info = await page.evaluate(() => {
      const svgs = [...document.querySelectorAll("svg")];
      const qr = svgs.find((s) => /qr/i.test(s.querySelector("title")?.textContent || ""));
      const barras = document.querySelector("svg rect + rect, svg g rect") ? [...document.querySelectorAll("svg")].find((s) => s.querySelectorAll("rect").length > 20) : null;
      const color = (el) => (el ? getComputedStyle(el).fill : "sin");
      const qrPath = qr ? qr.querySelectorAll("path")[1] : null;
      const barra = barras ? barras.querySelectorAll("rect")[1] : null;
      return { qr: !!qr, qrFill: color(qrPath), barras: !!barras, barraFill: color(barra) };
    });
    const oscuro = (c) => /rgb\((\d+), (\d+), (\d+)\)/.test(c) && c.match(/\d+/g).slice(0, 3).every((v) => Number(v) < 120);
    if (!info.qr || !oscuro(info.qrFill)) throw new Error("QR " + JSON.stringify(info));
    if (!info.barras || !oscuro(info.barraFill)) throw new Error("barras " + JSON.stringify(info));
    if (capturar) await captura(page, "estudiante_reserva_qr_carnet.png");
    return `QR ${info.qrFill}, barras ${info.barraFill}`;
  });

  await caso(g, "Operador: carnet demo → VÁLIDA, foco en el lector", async () => {
    await irA(page, "/comedor/operador/");
    await page.locator("#lector-puerta").waitFor();
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco inicial: " + (await foco(page)));
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco tras validar: " + (await foco(page)));
    if (capturar) await captura(page, "operador_valida.png");
  });
  await caso(g, "Doble clic en «Usar carnet demo» no tapa la VÁLIDA", async () => {
    // Ya hay una VÁLIDA; un segundo clic inmediato es rebote.
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.waitForTimeout(100);
    if (!(await page.getByText("VÁLIDA", { exact: true }).isVisible())) throw new Error("se perdió la VÁLIDA");
  });
  await caso(g, "Segundo intento real → YA UTILIZADA; contadores sin cambio", async () => {
    await esperarCarnet(page);
    const s0 = await estado(page);
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("YA UTILIZADA").first().waitFor();
    const s1 = await estado(page);
    if (s1.entregas.length !== s0.entregas.length) throw new Error("se registró otra entrega");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco");
    if (capturar) await captura(page, "operador_ya_utilizada.png");
  });
  await caso(g, "La reserva de la estudiante (carnet 20260001B en minúsculas) → VÁLIDA", async () => {
    await page.locator("#lector-puerta").fill("20260001b");
    await page.keyboard.press("Enter");
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await sinBasura(page);
  });

  await caso(g, "Panel admin cuadra: entregadas 122, retenidas 319, disponibles 59", async () => {
    await irA(page, "/comedor/admin/");
    await page.getByText("Centro de control").first().waitFor();
    const t = (await page.getByLabel("Indicadores del servicio").innerText()).replace(/\s+/g, " ");
    for (const v of ["122", "319", "59"]) if (!t.includes(v)) throw new Error(`falta ${v}: ${t.slice(0, 200)}`);
    await sinBasura(page);
  });
  await caso(g, "Simular vencimiento (doble clic) libera una sola ración: 60", async () => {
    await page.getByRole("button", { name: /simular vencimiento/i }).dblclick();
    await page.waitForTimeout(200);
    const s = await estado(page);
    const disp = 500 - enAlmuerzo(s, "CONFIRMADA").length - s.entregas.filter((e) => e.servicioId === "hoy-almuerzo").length;
    const t = (await page.getByLabel("Indicadores del servicio").innerText()).replace(/\s+/g, " ");
    if (!/\b60\b/.test(t)) throw new Error("indicadores: " + t.slice(0, 200));
    if (capturar) await captura(page, "admin_panel.png");
    return `disponibles calculado ${disp}`;
  });
  await caso(g, "Cierre: alta demanda y dos a la vez → resultado y 0 disponibles", async () => {
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.getByText(/resultado: dos solicitudes/i).waitFor();
    await page.getByText(/simulación de la regla/i).first().waitFor();
    if (capturar) await captura(page, "admin_dos_a_la_vez.png");
    await sinBasura(page);
  });
  await caso(g, "Estudiante: 0 disponibles y su ración ya recibida", async () => {
    await irA(page, "/comedor/estudiante/");
    await page.getByText("Ya recibiste tu ración en este servicio").waitFor();
    await sinBasura(page);
  });
  await caso(g, "Reiniciar demo deja la semilla (60 disponibles, sin reserva propia)", async () => {
    await reiniciar(page);
    const s = await estado(page);
    const propias = s.reservas.filter((r) => r.beneficiario === "20260001B" && r.servicioId === "hoy-almuerzo");
    if (propias.length) throw new Error("quedó la reserva de la estudiante");
    await page.getByRole("button", { name: /reservar ración/i }).waitFor();
    const t = await page.locator("body").innerText();
    if (!/\b60\b/.test(t)) throw new Error("no volvió a 60");
  });
  await page.close();
}

async function robustez(ctx) {
  const g = "Robustez";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/estudiante/");
  await reiniciar(page);

  await caso(g, "F5 a mitad de la reserva: vuelve al menú, sin reserva fantasma", async () => {
    await page.getByRole("button", { name: /reservar ración/i }).click();
    await page.getByRole("button", { name: /continuar al turno/i }).click();
    await page.reload({ waitUntil: "networkidle" });
    await page.getByRole("button", { name: /reservar ración/i }).waitFor();
    const s = await estado(page);
    if (s.reservas.some((r) => r.beneficiario === "20260001B" && r.servicioId === "hoy-almuerzo")) throw new Error("reserva creada");
  });
  await caso(g, "Atrás / Adelante entre roles", async () => {
    await irA(page, "/comedor/operador/");
    await irA(page, "/comedor/admin/");
    await page.goBack({ waitUntil: "networkidle" });
    await page.locator("#lector-puerta").waitFor();
    await page.goBack({ waitUntil: "networkidle" });
    await page.getByText("Almuerzo de hoy").first().waitFor();
    await page.goForward({ waitUntil: "networkidle" });
    await page.locator("#lector-puerta").waitFor();
    await sinBasura(page);
  });
  await caso(g, "Cambiar de rol a mitad del flujo y volver: menú limpio", async () => {
    await irA(page, "/comedor/estudiante/");
    await page.getByRole("button", { name: /reservar ración/i }).click();
    await irA(page, "/comedor/admin/");
    await irA(page, "/comedor/estudiante/");
    await page.getByRole("button", { name: /reservar ración/i }).waitFor();
  });
  await caso(g, "Cancelar y volver a reservar", async () => {
    await page.getByRole("button", { name: /reservar ración/i }).click();
    await page.getByRole("button", { name: /continuar al turno/i }).click();
    await page.getByRole("radio", { name: /12:30 – 13:00/ }).click();
    await page.getByRole("button", { name: /revisar resumen/i }).click();
    await page.getByRole("button", { name: /confirmar reserva/i }).click();
    await page.getByText(/tu carnet queda habilitado/i).waitFor();
    await page.getByRole("button", { name: /cancelar reserva/i }).click();
    await page.getByRole("button", { name: /sí, cancelar reserva/i }).dblclick().catch(() => {});
    await page.getByText("Cancelada", { exact: true }).first().waitFor();
    const nav = page.getByRole("navigation", { name: /vistas del estudiante/i });
    await page.getByRole("button", { name: /reservar de nuevo|volver a reservar|reservar otra vez/i }).first().click();
    await page.getByRole("button", { name: /continuar al turno/i }).click();
    await page.getByRole("radio", { name: /13:00 – 13:30/ }).click();
    await page.getByRole("button", { name: /revisar resumen/i }).click();
    await page.getByRole("button", { name: /confirmar reserva/i }).click();
    await page.getByText(/tu carnet queda habilitado/i).waitFor();
    const s = await estado(page);
    const propias = s.reservas.filter((r) => r.beneficiario === "20260001B" && r.servicioId === "hoy-almuerzo");
    if (propias.filter((r) => r.estado === "CONFIRMADA").length !== 1 || propias.filter((r) => r.estado === "CANCELADA").length !== 1)
      throw new Error(JSON.stringify(propias.map((r) => r.estado)));
  });
  await caso(g, "Desayuno CERRADO y cena PLANIFICADO: sin botón de reservar, con explicación", async () => {
    await page.getByRole("button", { name: /^menú/i }).first().click().catch(() => {});
    await page.getByRole("tab", { name: "Desayuno" }).click();
    await page.waitForTimeout(150);
    if (await page.getByRole("button", { name: /reservar ración/i }).isVisible()) throw new Error("se puede reservar desayuno");
    const t1 = await page.locator("main").innerText();
    await page.getByRole("tab", { name: "Cena" }).click();
    await page.waitForTimeout(150);
    if (await page.getByRole("button", { name: /reservar ración/i }).isVisible()) throw new Error("se puede reservar cena");
    const t2 = await page.locator("main").innerText();
    await sinBasura(page);
    await page.getByRole("button", { name: /mañana/i }).first().click();
    await page.waitForTimeout(150);
    await sinBasura(page);
    await page.getByRole("button", { name: /^hoy/i }).first().click();
    await page.getByRole("tab", { name: "Almuerzo" }).click();
    return (t1.match(/cerrad[ao][^\n]*/i) || [""])[0].slice(0, 60) + " / " + (t2.match(/planific[^\n]*/i) || [""])[0].slice(0, 60);
  });

  // Puerta
  await irA(page, "/comedor/operador/");
  await reiniciar(page);
  const lector = page.locator("#lector-puerta");
  await caso(g, "Puerta: vacío y espacios no cambian nada; foco se queda", async () => {
    await lector.fill("");
    await page.keyboard.press("Enter");
    await lector.fill("    ");
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: /validar ingreso/i }).dblclick();
    if (await page.getByText("CÓDIGO NO VÁLIDO").first().isVisible()) throw new Error("rechazo por vacío");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco");
  });
  await caso(g, "Puerta: texto larguísimo y símbolos → CÓDIGO NO VÁLIDO sin desbordar", async () => {
    await lector.fill("A".repeat(5000));
    const largo = (await lector.inputValue()).length;
    await page.keyboard.press("Enter");
    await page.getByText("CÓDIGO NO VÁLIDO").first().waitFor();
    await esperarCarnet(page);
    await lector.fill("<script>%$#&*¿¡ñ");
    await page.keyboard.press("Enter");
    await page.getByText("CÓDIGO NO VÁLIDO").first().waitFor();
    const desborde = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    if (desborde) throw new Error("desborde horizontal");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco");
    return `campo acepta ${largo} caracteres`;
  });
  await caso(g, "Puerta: mismo carnet tres veces → VÁLIDA, YA UTILIZADA, YA UTILIZADA", async () => {
    await esperarCarnet(page);
    const vistos = [];
    for (let i = 0; i < 3; i++) {
      await lector.fill(CARNET_DEMO.toLowerCase());
      await page.keyboard.press("Enter");
      await page.waitForTimeout(150);
      vistos.push((await page.getByText("VÁLIDA", { exact: true }).isVisible()) ? "VÁLIDA" : (await page.getByText("YA UTILIZADA").first().isVisible()) ? "YA UTILIZADA" : "?");
      await esperarCarnet(page);
    }
    if (vistos.join() !== "VÁLIDA,YA UTILIZADA,YA UTILIZADA") throw new Error(vistos.join());
  });
  await caso(g, "Puerta (O1-C, F): sin «Excepción: llegó sin reserva»; SIN_RESERVA explica sin ofrecer excepción y el foco sigue en el lector", async () => {
    // Antes: abrir y cerrar el diálogo de la excepción. La atención convencional queda oculta tras su interruptor.
    if (await page.getByRole("button", { name: /excepción: llegó sin reserva/i }).count()) throw new Error("sigue la excepción en la tarjeta");
    if (await page.getByText(/solo para quien aún no usa la app/i).count()) throw new Error("sigue la nota de la excepción");
    await esperarCarnet(page);
    const [libre] = await sinRacionAlmuerzo(page);
    await escribirEnLector(page, libre);
    await page.getByText("SIN RESERVA").first().waitFor();
    await page.getByText(/invítalo a reservar desde su celular/i).waitFor();
    if (await page.getByRole("button", { name: /atender sin reserva/i }).count()) throw new Error("se ofrece «Atender sin reserva (excepción)»");
    if (await page.getByText(/como excepción/i).count()) throw new Error("el texto aún menciona la excepción");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco " + (await foco(page)));
    return libre;
  });
  await caso(g, "Puerta: cambiar servicio en curso devuelve el foco al lector y limpia el resultado", async () => {
    await page.getByLabel("Servicio en curso").click();
    await page.getByRole("option", { name: /desayuno/i }).first().click();
    await page.waitForTimeout(300);
    const f = await foco(page);
    await sinBasura(page);
    await page.getByLabel("Servicio en curso").click();
    await page.getByRole("option", { name: /almuerzo de hoy|almuerzo · hoy|hoy.*almuerzo|almuerzo/i }).first().click();
    await page.waitForTimeout(300);
    if (f !== "lector-puerta" || (await foco(page)) !== "lector-puerta") throw new Error(`foco ${f} / ${await foco(page)}`);
  });
  await caso(g, "Servicio agotado (alta demanda + dos a la vez): la puerta valida reservas y no registra entregas convencionales", async () => {
    // Antes: entregas convencionales hasta agotar. Con la excepción oculta (O1-C, F) se comprueba
    // que con 0 disponibles la puerta sigue entregando a quien reservó y no suma convencionales.
    await irA(page, "/comedor/admin/");
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.getByText(/resultado: dos solicitudes/i).waitFor();
    await irA(page, "/comedor/operador/");
    const s0 = await estado(page);
    const conv0 = s0.entregas.filter((e) => e.servicioId === "hoy-almuerzo" && e.canal === "CONVENCIONAL").length;
    const [conReserva] = await confirmadosAlmuerzo(page);
    await escribirEnLector(page, conReserva);
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await esperarCarnet(page);
    const [libre] = await sinRacionAlmuerzo(page);
    await escribirEnLector(page, libre);
    await page.getByText("SIN RESERVA").first().waitFor();
    const s1 = await estado(page);
    const conv1 = s1.entregas.filter((e) => e.servicioId === "hoy-almuerzo" && e.canal === "CONVENCIONAL").length;
    if (conv1 !== conv0) throw new Error(`entregas convencionales ${conv0}→${conv1}`);
    if (await page.getByRole("button", { name: /atender sin reserva/i }).count()) throw new Error("se ofrece la excepción");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco");
    return `VÁLIDA ${conReserva} · SIN RESERVA ${libre}`;
  });
  await caso(g, "Reiniciar demo desde otra pestaña con un diálogo abierto", async () => {
    // El diálogo abierto es ahora la ventana de edición de Cupos (la excepción de la puerta está oculta, O1-C).
    await irA(page, "/comedor/admin/cupos/");
    const d = await abrirEdicion(page);
    await d.getByLabel(/variación de raciones/i).fill("25");
    const otra = await ctx.newPage();
    vigilar(otra);
    await irA(otra, "/comedor/admin/");
    await reiniciar(otra);
    await otra.close();
    await page.waitForTimeout(800);
    await sinBasura(page);
    if (await page.getByRole("dialog").count()) throw new Error("la ventana de edición sigue abierta tras el reinicio");
    if (await page.getByText(/editando/i).count()) throw new Error("quedó «Editando»");
    await irA(page, "/comedor/operador/");
    const t = await page.locator("body").innerText();
    if (/SIN RESERVA|SIN CUPO/.test(t)) throw new Error("quedó un resultado viejo en la puerta");
    return "ventana y resultado se limpian";
  });
  await caso(g, "Reiniciar demo con un resultado visible lo limpia (misma pestaña)", async () => {
    await page.getByRole("button", { name: /usar código de reserva demo/i }).click();
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await reiniciar(page);
    if (await page.getByText("VÁLIDA", { exact: true }).isVisible()) throw new Error("VÁLIDA vieja sigue en pantalla");
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco no vuelve al lector tras reiniciar (" + (await foco(page)) + ")");
  });

  // Admin
  await irA(page, "/comedor/admin/");
  await caso(g, "Simulaciones repetidas en cualquier orden: sin errores ni pantalla rara", async () => {
    const orden = ["dos personas", "dos personas", "alta demanda", "vencimiento", "dos personas", "alta demanda", "vencimiento", "vencimiento"];
    const avisos = [];
    for (const b of orden) {
      await page.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
      await page.waitForTimeout(600);
      await sinBasura(page);
      const alerta = page.getByRole("alert").filter({ hasText: /acción no realizada/i });
      if (await alerta.count()) avisos.push(b + ": " + (await alerta.first().innerText()).replace(/\s+/g, " ").slice(19, 110));
    }
    return avisos.join(" · ") || "sin rechazos";
  });
  await caso(g, "Reiniciar demo limpia el resultado de «dos a la vez»", async () => {
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.getByText(/resultado: dos solicitudes/i).waitFor();
    await reiniciar(page);
    if (await page.getByText(/resultado: dos solicitudes/i).isVisible()) throw new Error("resultado viejo visible");
  });
  await caso(g, "Admin: cambiar día y servicio en todas las combinaciones", async () => {
    for (const f of ["Mañana", "Hoy"]) {
      await page.getByLabel("Fecha del servicio").click();
      await page.getByRole("option", { name: f }).click();
      for (const t of ["Desayuno", "Cena", "Almuerzo"]) {
        await page.getByLabel("Tipo de servicio").click();
        await page.getByRole("option", { name: t }).click();
        await page.waitForTimeout(150);
        await sinBasura(page);
      }
    }
  });
  await page.close();
}

// ───────────── A1-C2: casos añadidos ─────────────
const ALM = "hoy-almuerzo";
/** Cifra grande de una tarjeta «Indicador» por su etiqueta exacta, dentro de una sección. */
async function cifra(page, seccion, etiqueta) {
  const sec = page.getByLabel(seccion);
  const tarjeta = sec.locator("> *").filter({ has: page.locator("span", { hasText: new RegExp(`^${etiqueta}$`) }) }).first();
  const t = (await tarjeta.locator("p.text-cifra").first().innerText()).replace(/\s+/g, "");
  if (!/^\d+$/.test(t)) throw new Error(`cifra rara en ${etiqueta}: ${t}`);
  return Number(t);
}
/** Capacidad del almuerzo según lo guardado: planificadas + ajustes. */
async function capacidadGuardada(page, servicioId = ALM) {
  const s = await estado(page);
  if (s.semilla) return 500;
  const serv = s.servicios.find((x) => x.id === servicioId);
  return serv.planificadas + s.ajustes.filter((a) => a.servicioId === servicioId).reduce((n, a) => n + a.cantidad, 0);
}
/** disponibles + retenidas + entregadas === capacidad, leído de la pantalla del Centro de control. */
async function identidad(page) {
  const d = await cifra(page, "Indicadores del servicio", "Disponibles");
  const r = await cifra(page, "Indicadores del servicio", "Retenidas");
  const e = await cifra(page, "Indicadores del servicio", "Entregadas");
  const c = await capacidadGuardada(page);
  if (d + r + e !== c) throw new Error(`identidad rota: ${d}+${r}+${e} != ${c}`);
  return `${d}+${r}+${e}=${c}`;
}
async function irPorBarra(page, rol) {
  await page.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: rol }).click();
}
async function irPorMenuAdmin(page, nombre) {
  await page.getByRole("navigation", { name: "Administración" }).getByRole("link", { name: nombre }).click();
}
async function escribirEnLector(page, texto) {
  await page.locator("#lector-puerta").fill(texto);
  await page.keyboard.press("Enter");
}
async function guardarEstado(page, mutar) {
  await page.evaluate((cuerpo) => {
    const crudo = JSON.parse(localStorage.getItem("uni-comedor-v2"));
    // eslint-disable-next-line no-new-func
    crudo.state = new Function("s", cuerpo)(crudo.state);
    localStorage.setItem("uni-comedor-v2", JSON.stringify(crudo));
  }, mutar);
}
/** Beneficiarios de la semilla con reserva CONFIRMADA en el almuerzo (sin el carnet demo). */
async function confirmadosAlmuerzo(page) {
  const s = await estado(page);
  return [...new Set(enAlmuerzo(s, "CONFIRMADA").map((r) => r.beneficiario))].filter((b) => b !== CARNET_DEMO && b !== "20260001B");
}
async function sinRacionAlmuerzo(page) {
  const s = await estado(page);
  const con = new Set([...enAlmuerzo(s).filter((r) => r.estado === "CONFIRMADA" || r.estado === "ENTREGADA").map((r) => r.beneficiario), ...s.entregas.filter((e) => e.servicioId === ALM && e.beneficiario).map((e) => e.beneficiario)]);
  return s.beneficiarios.map((b) => b.codigo).filter((c) => !con.has(c));
}

async function ampliada(ctx) {
  const g = "Flujo y robustez (A1-C2)";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/estudiante/");
  await reiniciar(page);

  await caso(g, "Barra: cambiar de rol con clic, sin recargar la página", async () => {
    await page.evaluate(() => { window.__sinRecarga = 42; });
    await irPorBarra(page, "Operador");
    await page.locator("#lector-puerta").waitFor();
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    if ((await page.evaluate(() => window.__sinRecarga)) !== 42) throw new Error("la página se recargó");
    await sinBasura(page);
  });
  await caso(g, "Estudiante: reservar en la app y verificar en la puerta (textos del camino normal)", async () => {
    await page.getByText(/reservas aquí; en la puerta solo pasas tu carnet o muestras el QR/i).waitFor();
    await irPorBarra(page, "Operador");
    await page.getByText(/la reserva se hace en la app/i).first().waitFor();
    await page.getByText("Listo para verificar").waitFor();
    // O1-C (F): la excepción ya no está en la tarjeta (antes se medía que fuera más chica que «Validar»).
    if (await page.getByRole("button", { name: /excepción: llegó sin reserva/i }).count()) throw new Error("sigue la excepción");
    if (await page.getByRole("button", { name: /^atención convencional$/i }).count()) throw new Error("queda el botón protagonista");
    const validar = await page.getByRole("button", { name: /validar ingreso/i }).boundingBox();
    return `validar ${Math.round(validar.width)}x${Math.round(validar.height)}; sin excepción`;
  });
  await caso(g, "Puerta: insignia «Lector activo» sigue al foco; sin foco dice «Activar lector» (nunca «Lector en pausa») y un clic lo reactiva", async () => {
    await page.getByRole("button", { name: "Lector activo" }).waitFor();
    const antes = await page.getByRole("button", { name: "Lector activo" }).boundingBox();
    await page.evaluate(() => document.activeElement.blur());
    const activar = page.getByRole("button", { name: "Activar lector" });
    await activar.waitFor();
    if (await page.getByText(/lector en pausa/i).count()) throw new Error("se lee «Lector en pausa»");
    const despues = await activar.boundingBox();
    if (Math.abs(antes.x - despues.x) > 1 || Math.abs(antes.width - despues.width) > 1) throw new Error("la insignia se movió al cambiar");
    await activar.click();
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco: " + (await foco(page)));
    await page.getByRole("button", { name: "Lector activo" }).waitFor();
    const ph = await page.locator("#lector-puerta").getAttribute("placeholder");
    if (!ph.includes(CARNET_DEMO)) throw new Error("placeholder: " + ph);
    return ph;
  });
  await caso(g, "Puerta: segundo clic deliberado (0,6 s) en «Usar carnet demo» → YA UTILIZADA", async () => {
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await page.waitForTimeout(600);
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("YA UTILIZADA").first().waitFor();
  });
  await caso(g, "Puerta: dos carnets distintos en menos de 0,4 s → dos VÁLIDAS", async () => {
    const [a, b] = await confirmadosAlmuerzo(page);
    const s0 = await estado(page);
    const t0 = Date.now();
    await escribirEnLector(page, a);
    await escribirEnLector(page, b);
    const ms = Date.now() - t0;
    await page.waitForTimeout(150);
    const s1 = await estado(page);
    const nuevas = s1.entregas.slice(s0.entregas.length).map((e) => e.beneficiario);
    if (nuevas.join() !== [a, b].join()) throw new Error(`entregas nuevas: ${nuevas.join()} (${ms} ms)`);
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    return `${a} y ${b} en ${ms} ms`;
  });
  await caso(g, "Puerta: SIN_RESERVA → invita a reservar, sin excepción ni entrega (O1-C, F)", async () => {
    // Antes: «Atender sin reserva (excepción)» con el carnet ya escrito. La atención convencional queda oculta.
    await esperarCarnet(page);
    const [c] = await sinRacionAlmuerzo(page);
    const s0 = await estado(page);
    await escribirEnLector(page, c);
    await page.getByText("No tiene reserva en este servicio").waitFor();
    await page.getByText(/invítalo a reservar desde su celular/i).waitFor();
    if (await page.getByRole("button", { name: /atender sin reserva/i }).count()) throw new Error("se ofrece la excepción");
    const s1 = await estado(page);
    if (s1.entregas.length !== s0.entregas.length) throw new Error("se registró una entrega");
    // El código leído va alineado con el texto del rechazo (O1-C, F: «Código inválido» desalineado).
    const fila = page.getByText("Código leído").first();
    const titulo = page.getByText("No tiene reserva en este servicio");
    const [bf, bt] = [await fila.boundingBox(), await titulo.boundingBox()];
    if (Math.abs(bf.x - bt.x) > 1) throw new Error(`código leído en x=${bf.x}, título en x=${bt.x}`);
    if ((await foco(page)) !== "lector-puerta") throw new Error("foco");
    return c;
  });
  await caso(g, "Puerta: quien ya tiene reserva pasa su carnet → VÁLIDA, una sola entrega digital", async () => {
    // Antes: la excepción para quien ya tenía reserva (YA_TIENE_RACION, sigue en el dominio y en las pruebas unitarias).
    await esperarCarnet(page);
    const [c] = (await confirmadosAlmuerzo(page)).slice(5);
    const s0 = await estado(page);
    await escribirEnLector(page, c);
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    const s1 = await estado(page);
    const nuevas = s1.entregas.slice(s0.entregas.length);
    if (nuevas.length !== 1 || nuevas[0].canal !== "DIGITAL" || nuevas[0].beneficiario !== c) throw new Error(JSON.stringify(nuevas));
    return c;
  });
  await caso(g, "Puerta: reserva de otro servicio → RESERVA NO VIGENTE con explicación", async () => {
    const s = await estado(page);
    const otra = s.reservas.find((r) => r.servicioId !== ALM && r.estado !== "ENTREGADA");
    await escribirEnLector(page, otra.codigo);
    await page.getByText(/corresponde a otro servicio/i).waitFor();
    const vacios = await page.locator("section[aria-live] p").evaluateAll((ps) => ps.filter((p) => !p.textContent.trim()).length);
    if (vacios) throw new Error(`${vacios} párrafos vacíos`);
    return otra.codigo;
  });
  await caso(g, "Puerta: servicio no abierto (cena) → explicación, nunca subtítulo vacío", async () => {
    await page.getByLabel("Servicio en curso").click();
    await page.getByRole("option", { name: /cena/i }).first().click();
    await page.waitForTimeout(200);
    const s = await estado(page);
    const deCena = s.reservas.find((r) => r.servicioId === s.servicioEnCursoId && r.estado === "CONFIRMADA");
    await escribirEnLector(page, deCena ? deCena.codigo : CARNET_DEMO);
    await page.waitForTimeout(200);
    const t = (await page.locator("section[aria-live]").filter({ has: page.locator("p.font-display") }).innerText()).replace(/\s+/g, " ");
    const vacios = await page.locator("section[aria-live] p").evaluateAll((ps) => ps.filter((p) => !p.textContent.trim()).length);
    if (vacios) throw new Error(`párrafo vacío: ${t.slice(0, 120)}`);
    await page.getByLabel("Servicio en curso").click();
    await page.getByRole("option", { name: /almuerzo/i }).first().click();
    await page.waitForTimeout(200);
    return t.slice(0, 110);
  });
  await caso(g, "Puerta: reserva «Para llevar» descuenta del total y queda como LLEVAR", async () => {
    // Antes por la excepción; ahora por el camino normal: una reserva para llevar de la semilla.
    await esperarCarnet(page);
    const s0 = await estado(page);
    const llevar = enAlmuerzo(s0, "CONFIRMADA").find((r) => r.modalidad === "LLEVAR");
    if (!llevar) throw new Error("la semilla no tiene reservas para llevar confirmadas");
    await escribirEnLector(page, llevar.codigo);
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await page.getByText(/punto de retiro/i).first().waitFor();
    const s = await estado(page);
    const nueva = s.entregas[s.entregas.length - 1];
    if (nueva.canal !== "DIGITAL" || nueva.modalidad !== "LLEVAR") throw new Error(JSON.stringify(nueva));
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    return await identidad(page);
  });
  await caso(g, "Identidad disponibles + retenidas + entregadas = capacidad tras cada simulación y repetición", async () => {
    await reiniciar(page);
    const orden = ["vencimiento", "alta demanda", "dos personas", "vencimiento", "dos personas", "alta demanda", "vencimiento", "vencimiento", "dos personas", "dos personas"];
    const vistos = [await identidad(page)];
    for (const b of orden) {
      await page.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
      await page.waitForTimeout(550);
      vistos.push(await identidad(page));
      await sinBasura(page);
    }
    return vistos.join(" · ").slice(0, 280);
  });
  await caso(g, "«Disponibles tras el cierre» no queda obsoleto tras otra simulación", async () => {
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.waitForTimeout(550);
    if (await page.getByText(/resultado: dos solicitudes/i).isVisible()) {
      await page.getByRole("button", { name: /simular vencimiento/i }).click();
      await page.waitForTimeout(550);
      if (await page.getByText(/disponibles tras el cierre: 0/i).isVisible()) throw new Error("sigue el recuadro con 0 y ya hay 1 disponible");
      return "recuadro retirado al vencer";
    }
    return "sin recuadro visible";
  });
  await caso(g, "Cerrar reservas: Estudiante sin «Reservar» y Puerta sigue validando; Abrir lo devuelve", async () => {
    await reiniciar(page);
    await page.getByRole("button", { name: /cerrar reservas/i }).click();
    await page.waitForTimeout(300);
    if ((await estado(page)).servicios.find((s) => s.id === ALM).estado !== "CERRADO") throw new Error("no quedó CERRADO");
    await irPorBarra(page, "Estudiante");
    await page.getByText("Las reservas de este servicio están cerradas").waitFor();
    if (await page.getByRole("button", { name: /reservar ración/i }).isVisible()) throw new Error("se puede reservar");
    await irPorBarra(page, "Operador");
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await irPorBarra(page, "Administrador");
    await page.getByRole("button", { name: /abrir reservas/i }).click();
    await page.waitForTimeout(300);
    await irPorBarra(page, "Estudiante");
    await page.getByRole("button", { name: /reservar ración/i }).waitFor();
  });
  await caso(g, "Estudiante (O1-C, D): sin «Tengo intención de asistir»; una sola acción, reservar", async () => {
    // Antes: doble clic en «Tengo intención de asistir». La intención sigue en el dominio, sin botón.
    await page.getByRole("button", { name: /reservar ración/i }).waitFor();
    if (await page.getByRole("button", { name: /intención de asistir/i }).count()) throw new Error("sigue el botón de intención");
    if (await page.getByText(/no separa ración|intención/i).count()) throw new Error("queda un texto de intención");
    for (const t of ["Desayuno", "Cena"]) {
      await page.getByRole("tab", { name: t }).click();
      await page.waitForTimeout(150);
      if (await page.getByText(/intención/i).count()) throw new Error(`texto de intención en ${t}`);
    }
    await page.getByRole("tab", { name: "Almuerzo" }).click();
    const s = await estado(page);
    const mias = (s.intenciones || []).filter((i) => i.beneficiario === "20260001B").length;
    if (mias !== 0) throw new Error(`intenciones registradas: ${mias}`);
  });
  await caso(g, "«Simular vencimiento» sin reservas confirmadas → aviso claro, sin cambios", async () => {
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    await guardarEstado(page, `s.reservas = s.reservas.map((r) => r.servicioId === "${ALM}" && r.estado === "CONFIRMADA" ? { ...r, estado: "CANCELADA", cerradaEn: s.reloj } : r); return s;`);
    await page.reload({ waitUntil: "networkidle" });
    const s0 = await estado(page);
    await page.getByRole("button", { name: /simular vencimiento/i }).click();
    await page.getByText(/no quedan reservas confirmadas que vencer/i).waitFor();
    if (JSON.stringify((await estado(page)).reservas) !== JSON.stringify(s0.reservas)) throw new Error("cambió algo");
    await identidad(page);
    await reiniciar(page);
  });
  await caso(g, "Reinicio desde otra pestaña con la bitácora en su tamaño de semilla cierra la ventana abierta", async () => {
    await irPorBarra(page, "Administrador");
    await reiniciar(page);
    // Para dejar la bitácora en su tamaño de semilla se usa solo estado de pantalla: la ventana de
    // edición de Cupos abierta (no guarda nada). Antes era el diálogo de la excepción, hoy oculta (O1-C).
    await page.waitForTimeout(900);
    const n = (await estado(page)).eventos?.length;
    await irPorMenuAdmin(page, "Servicios y cupos");
    await abrirEdicion(page);
    await page.waitForTimeout(900);
    const n2 = (await estado(page)).eventos?.length;
    if (n2 !== n) throw new Error(`la bitácora cambió: ${n} → ${n2}`);
    const otra = await ctx.newPage();
    vigilar(otra);
    await irA(otra, "/comedor/admin/");
    await reiniciar(otra);
    await otra.close();
    await page.getByRole("dialog").waitFor({ state: "hidden", timeout: 3000 });
    await page.getByText("Servicios, turnos y cupos").first().waitFor({ timeout: 3000 });
    const n3 = (await estado(page)).eventos?.length;
    if (n3 !== n) throw new Error(`la bitácora no quedó igual: ${n3}`);
    return `bitácora ${n} eventos antes y después; ventana cerrada`;
  });
  await caso(g, "?reiniciar=1 vuelve a la semilla", async () => {
    await irA(page, "/comedor/admin/");
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(400);
    await irA(page, "/comedor/admin/?reiniciar=1");
    await page.getByText("Centro de control").first().waitFor();
    await page.waitForTimeout(400);
    const d = await cifra(page, "Indicadores del servicio", "Disponibles");
    if (d !== 60) throw new Error("disponibles " + d);
    await sinBasura(page);
    return page.url().replace(BASE, "");
  });
  await caso(g, "Estado guardado corrupto («{mal») → semilla, sin errores", async () => {
    await page.evaluate(() => localStorage.setItem("uni-comedor-v2", "{mal"));
    await irA(page, "/comedor/estudiante/");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    if (!/\b60\b/.test(await page.locator("body").innerText())) throw new Error("no muestra 60");
    await sinBasura(page);
  });
  await caso(g, "Estado guardado de una versión vieja → semilla, sin errores", async () => {
    await page.evaluate(() => localStorage.setItem("uni-comedor-v2", JSON.stringify({ state: { reservas: [] }, version: 0 })));
    await irA(page, "/comedor/admin/");
    await page.getByText("Centro de control").first().waitFor();
    const d = await cifra(page, "Indicadores del servicio", "Disponibles");
    if (d !== 60) throw new Error("disponibles " + d);
    await sinBasura(page);
  });
  await caso(g, "Sin internet: cambiar de rol, validar y reservar siguen funcionando", async () => {
    await irA(page, "/comedor/estudiante/");
    await reiniciar(page);
    // Se espera a que la barra precargue las otras vistas antes de cortar la red.
    await page.waitForTimeout(1500);
    await ctx.setOffline(true);
    sinRed = true;
    cortesRed = 0;
    try {
      await irPorBarra(page, "Operador");
      await page.locator("#lector-puerta").waitFor({ timeout: 5000 });
      await page.getByRole("button", { name: /usar carnet demo/i }).click();
      await page.getByText("VÁLIDA", { exact: true }).waitFor();
      await irPorBarra(page, "Estudiante");
      await page.getByRole("button", { name: /reservar ración/i }).click({ timeout: 5000 });
      await page.getByRole("button", { name: /continuar al turno/i }).click();
      await page.getByRole("radio", { name: /12:30 – 13:00/ }).click();
      await page.getByRole("button", { name: /revisar resumen/i }).click();
      await page.getByRole("button", { name: /confirmar reserva/i }).click();
      await page.getByText(/tu carnet queda habilitado/i).waitFor();
      await sinBasura(page);
    } finally {
      await ctx.setOffline(false);
      sinRed = false;
    }
    await reiniciar(page);
    return `${cortesRed} precargas sin red (aviso de Chromium, ignorado)`;
  });
  await page.close();
}

async function pantallasP1(ctx) {
  const g = "Pantallas P1";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/admin/");
  await reiniciar(page);

  await caso(g, "Menú lateral: Servicios y cupos y Analítica enlazadas sin recarga; «Espera y liberadas» ya no aparece (O1-C, L)", async () => {
    await page.evaluate(() => { window.__sinRecarga = 7; });
    const menu = page.getByRole("navigation", { name: "Administración" });
    if (await menu.getByRole("link", { name: /espera/i }).count()) throw new Error("sigue el enlace a Espera y liberadas");
    await irPorMenuAdmin(page, "Servicios y cupos");
    await page.getByText("Servicios, turnos y cupos").first().waitFor();
    await irPorMenuAdmin(page, "Analítica");
    await page.getByText("Analítica ilustrativa").first().waitFor();
    await irPorMenuAdmin(page, "Centro de control");
    await page.getByText("Centro de control").first().waitFor();
    if ((await page.evaluate(() => window.__sinRecarga)) !== 7) throw new Error("recargó");
    return (await menu.innerText()).replace(/\s+/g, " · ");
  });

  // Cupos: turnos y capacidad se editan en una ventana (O1-C, I y J)
  await irPorMenuAdmin(page, "Servicios y cupos");
  await page.getByText("Servicios, turnos y cupos").first().waitFor();
  await caso(g, "Cupos (O1-C, I): sin «Editando» ni chip en la cabecera; la tabla ofrece «Editar» por servicio", async () => {
    if (await page.getByText(/editando/i).count()) throw new Error("queda «Editando»");
    const cab = await page.locator("main header").first().innerText();
    if (/ABIERTO|CERRADO|PLANIFICADO|COMPLETO/.test(cab)) throw new Error("chip de estado en la cabecera: " + cab);
    if (await page.getByRole("button", { name: /aplicar ajuste/i }).count()) throw new Error("el ajuste sigue en la página");
    if (await page.getByRole("button", { name: /editar turno/i }).count()) throw new Error("los turnos siguen en la página");
    const botones = page.getByRole("button", { name: /^editar (desayuno|almuerzo|cena) de hoy$/i });
    const n = await botones.count();
    if (n !== 3) throw new Error(`botones Editar: ${n}`);
    for (let i = 0; i < n; i++) {
      const b = botones.nth(i);
      if ((await b.innerText()).trim() !== "Editar") throw new Error("texto del botón: " + (await b.innerText()));
      if ((await b.getAttribute("aria-haspopup")) !== "dialog") throw new Error("sin aria-haspopup");
    }
    return cab.replace(/\s+/g, " ").slice(0, 80);
  });
  const ed = page.getByRole("dialog", { name: /^editar almuerzo de hoy$/i });
  const aplicar = ed.getByRole("button", { name: /aplicar ajuste/i });
  const cantidad = ed.getByLabel(/variación de raciones/i);
  const motivo = ed.getByLabel(/motivo del ajuste/i);
  await caso(g, "Cupos (O1-C, J): «Editar» abre la ventana con título, selector, turnos y ajuste", async () => {
    await abrirEdicion(page);
    await ed.getByLabel("Servicio a editar").waitFor();
    await ed.getByText("Ajuste de capacidad").waitFor();
    if ((await ed.getByRole("button", { name: /editar turno/i }).count()) < 1) throw new Error("sin turnos");
    const t = (await ed.innerText()).replace(/\s+/g, " ");
    if (!/Capacidad \d+ · Disponibles \d+/.test(t)) throw new Error("sin resumen de capacidad");
    const f = await foco(page);
    return `foco inicial en ${f || "(sin id)"}`;
  });
  await caso(g, "Cupos: ajuste sin motivo → aviso, sin cambios", async () => {
    await aplicar.click();
    await page.locator("[data-sonner-toast]").filter({ hasText: /motivo/i }).first().waitFor();
    if ((await estado(page)).ajustes?.length) throw new Error("se registró un ajuste");
  });
  await caso(g, "Cupos: +10 con doble clic en «Aplicar ajuste» registra uno solo", async () => {
    await ed.getByRole("button", { name: "+10", exact: true }).click();
    await motivo.fill("Lote adicional");
    await aplicar.dblclick();
    await page.waitForTimeout(700);
    const s = await estado(page);
    if (s.ajustes.length !== 1 || s.ajustes[0].cantidad !== 10) throw new Error(JSON.stringify(s.ajustes));
    await page.locator("[data-sonner-toast]").filter({ hasText: /capacidad ajustada \(\+10/i }).first().waitFor();
  });
  await caso(g, "Cupos: ampliar más que los sitios libres de los turnos se bloquea con explicación", async () => {
    if (!(await ed.getByRole("button", { name: "+25", exact: true }).isDisabled())) throw new Error("+25 habilitado con margen 20");
    await cantidad.fill("21");
    if (!(await aplicar.isDisabled())) throw new Error("21 permitido");
    await ed.getByText(/solo tienen sitio para 20 raciones más/i).waitFor();
    await cantidad.fill("20");
    await motivo.fill("Lote adicional 2");
    await aplicar.click();
    await page.waitForTimeout(600);
    if (!(await ed.getByRole("button", { name: "+10", exact: true }).isDisabled())) throw new Error("+10 habilitado sin margen");
  });
  await caso(g, "Cupos: reducir por debajo de lo comprometido se bloquea; −25 vale", async () => {
    await cantidad.fill("-1000");
    if (!(await aplicar.isDisabled())) throw new Error("-1000 permitido");
    await ed.getByRole("button", { name: "-25", exact: true }).click();
    await motivo.fill("Falta de insumo");
    await aplicar.click();
    await page.waitForTimeout(600);
    const s = await estado(page);
    if (s.ajustes.map((a) => a.cantidad).join() !== "10,20,-25") throw new Error(s.ajustes.map((a) => a.cantidad).join());
  });
  await caso(g, "Cupos: editar turno (ampliar) y el registro muestra el horario, no el identificador", async () => {
    await ed.getByRole("button", { name: /editar turno/i }).nth(1).click();
    const d = page.getByRole("dialog", { name: "Editar turno" });
    await d.locator("#turno-capacidad").fill("140");
    await d.getByRole("button", { name: /guardar turno/i }).dblclick();
    await d.waitFor({ state: "hidden" });
    await page.waitForTimeout(300);
    if (!(await ed.isVisible())) throw new Error("se cerró la ventana de edición al guardar el turno");
    if ((await page.evaluate(() => document.activeElement?.getAttribute("data-editar-turno"))) == null) throw new Error("el foco no volvió a «Editar turno»");
    const s = await estado(page);
    const ev = s.eventos.filter((e) => e.tipo === "TURNO_EDITADO");
    if (ev.length !== 1) throw new Error(`eventos de turno: ${ev.length}`);
    if (/hoy-almuerzo/.test(ev[0].detalle) || !/12:30/.test(ev[0].detalle)) throw new Error(ev[0].detalle);
    if (/hoy-almuerzo-t/.test(await ed.innerText())) throw new Error("identificador interno visible");
    return ev[0].detalle;
  });
  await caso(g, "Cupos: reducir un turno por debajo de lo necesario se bloquea con explicación", async () => {
    await ed.getByRole("button", { name: /editar turno/i }).nth(1).click();
    const d = page.getByRole("dialog", { name: "Editar turno" });
    await d.locator("#turno-capacidad").fill("110");
    const bloqueado = await d.getByRole("button", { name: /guardar turno/i }).isDisabled();
    const txt = (await d.innerText()).replace(/\s+/g, " ");
    await d.getByRole("button", { name: /cancelar/i }).click();
    await d.waitFor({ state: "hidden" });
    if (!bloqueado) throw new Error("se permite: " + txt.slice(0, 120));
  });
  await caso(g, "Cupos (O1-C, J): el selector de la ventana cambia de servicio sin cerrarla", async () => {
    await ed.getByLabel("Servicio a editar").click();
    await page.getByRole("option", { name: "Cena de hoy" }).click();
    const cena = page.getByRole("dialog", { name: /^editar cena de hoy$/i });
    await cena.waitFor();
    await cena.getByText("Ajuste de capacidad").waitFor();
    await sinBasura(page);
    await cena.getByLabel("Servicio a editar").click();
    await page.getByRole("option", { name: "Almuerzo de hoy" }).click();
    await ed.waitFor();
    // Escape cierra y el foco vuelve al «Editar» del servicio editado.
    await page.keyboard.press("Escape");
    await ed.waitFor({ state: "hidden" });
    await page.waitForTimeout(250);
    const f = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    if (!/^editar almuerzo de hoy$/i.test(f || "")) throw new Error("foco tras Escape: " + f);
    return f;
  });
  await caso(g, "Cupos (O1-C, K): «Registro de cambios» cerrado al entrar; al abrirlo muestra los ajustes y desplaza", async () => {
    const boton = page.getByRole("button", { name: /registro de cambios/i });
    if ((await boton.getAttribute("aria-expanded")) !== "false") throw new Error("registro abierto al inicio");
    await boton.click();
    const cuerpo = page.getByRole("region", { name: "Registro de cambios (desplazable)" });
    await cuerpo.waitFor();
    await cuerpo.getByText("Capacidad +10").first().waitFor();
    const r = await cuerpo.evaluate((n) => ({ alto: n.clientHeight, total: n.scrollHeight, desborde: getComputedStyle(n).overflowY }));
    if (r.desborde !== "auto") throw new Error("sin desplazamiento propio");
    await boton.click();
    if (await cuerpo.count()) throw new Error("no se cerró");
    return `alto ${r.alto} de ${r.total}`;
  });
  await caso(g, "Cupos: elegir cada servicio de hoy y de mañana, sin texto raro", async () => {
    for (const f of ["Mañana", "Hoy"]) {
      await page.getByLabel("Fecha de los servicios").click();
      await page.getByRole("option", { name: f }).click();
      await page.waitForTimeout(150);
      const botones = page.getByRole("button", { name: /^editar (desayuno|almuerzo|cena)/i });
      for (let i = 0; i < (await botones.count()); i++) {
        await botones.nth(i).click();
        await page.getByRole("dialog").waitFor();
        await page.waitForTimeout(120);
        await sinBasura(page);
        await cerrarEdicion(page);
      }
    }
  });
  await caso(g, "Cupos → Centro de control: identidad y simulaciones de cierre siguen cuadrando", async () => {
    await irPorMenuAdmin(page, "Centro de control");
    await page.getByText("Centro de control").first().waitFor();
    const v = [await identidad(page)];
    for (const b of ["alta demanda", "dos personas", "vencimiento", "dos personas"]) {
      await page.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
      await page.waitForTimeout(550);
      v.push(await identidad(page));
    }
    await page.getByText(/resultado: dos solicitudes/i).waitFor();
    return v.join(" · ");
  });
  await caso(g, "Cupos: F5 conserva los cambios y la pantalla carga bien", async () => {
    await irPorMenuAdmin(page, "Servicios y cupos");
    await page.waitForURL(/\/comedor\/admin\/cupos\/?$/);
    await page.reload({ waitUntil: "networkidle" });
    await page.getByText("Servicios, turnos y cupos").first().waitFor({ timeout: 8000 }).catch(async () => {
      throw new Error(`${page.url()} · ${(await page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 220)}`);
    });
    const s = await estado(page);
    if (!s.ajustes.some((a) => a.motivo === "Lote adicional")) throw new Error("se perdió el ajuste");
    const cap = s.servicios.find((x) => x.id === ALM).planificadas + s.ajustes.filter((a) => a.servicioId === ALM).reduce((t, a) => t + a.cantidad, 0);
    if (!(await page.locator("main").innerText()).includes(String(cap))) throw new Error("no muestra la capacidad " + cap);
    await sinBasura(page);
    return `capacidad ${cap} tras F5`;
  });

  // Espera y liberadas: pantalla oculta; el aviso a estudiantes sale solo al vencer (O1-C, L)
  await reiniciar(page);
  await caso(g, "Espera (O1-C, L): la dirección /comedor/admin/espera/ lleva al Centro de control", async () => {
    await irA(page, "/comedor/admin/espera/");
    await page.waitForURL(/\/comedor\/admin\/?(\?.*)?$/, { timeout: 5000 });
    await page.getByText("Centro de control").first().waitFor();
    if (await page.getByText("Espera y raciones liberadas").count()) throw new Error("se ve la pantalla oculta");
    await sinBasura(page);
    return page.url().replace(BASE, "");
  });
  await caso(g, "Espera (O1-C, L): «Simular vencimiento» libera una ración y publica solo el aviso a estudiantes", async () => {
    const d0 = await cifra(page, "Indicadores del servicio", "Disponibles");
    await page.getByRole("button", { name: /simular vencimiento/i }).click();
    await page.waitForTimeout(700);
    const d1 = await cifra(page, "Indicadores del servicio", "Disponibles");
    if (d1 !== d0 + 1) throw new Error(`disponibles ${d0}→${d1}`);
    await page.locator("[data-sonner-toast]").filter({ hasText: /aviso a estudiantes publicado automáticamente/i }).first().waitFor();
    const s = await estado(page);
    if (!s.avisoLiberadas || s.avisoLiberadas.servicioId !== ALM) throw new Error("sin aviso guardado: " + JSON.stringify(s.avisoLiberadas));
    const nr = await cifra(page, "Indicadores del servicio", "No recogidas");
    await page.getByText("Liberadas al vencer").first().waitFor();
    await irPorBarra(page, "Estudiante");
    await page.getByText("Raciones liberadas (simulado)").waitFor();
    await page.getByText(/hay cupos liberados en almuerzo de hoy/i).waitFor();
    return `disponibles ${d0}→${d1} · no recogidas ${nr}`;
  });
  await caso(g, "Espera (O1-C, L): al agotar, cerrar o reabrir el servicio el aviso no reaparece", async () => {
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(550);
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.waitForTimeout(550);
    await identidad(page);
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    if (await page.getByText("Raciones liberadas (simulado)").count()) throw new Error("aviso con 0 disponibles");
    await irPorBarra(page, "Administrador");
    await page.getByRole("button", { name: /cerrar reservas/i }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /abrir reservas/i }).click();
    await page.waitForTimeout(300);
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    if (await page.getByText("Raciones liberadas (simulado)").count()) throw new Error("el aviso reapareció al reabrir");
  });
  await caso(g, "Espera (O1-C, L): con las reservas cerradas, vencer no publica aviso", async () => {
    await reiniciar(page);
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    await page.getByRole("button", { name: /cerrar reservas/i }).click();
    await page.waitForTimeout(300);
    await page.getByRole("button", { name: /simular vencimiento/i }).click();
    await page.waitForTimeout(600);
    if ((await estado(page)).avisoLiberadas) throw new Error("aviso publicado con el servicio cerrado");
    await page.getByRole("button", { name: /abrir reservas/i }).click();
    await page.waitForTimeout(300);
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    if (await page.getByText("Raciones liberadas (simulado)").count()) throw new Error("aviso al reabrir");
    await irPorBarra(page, "Administrador");
    await reiniciar(page);
  });

  // Analítica
  await irPorMenuAdmin(page, "Analítica");
  await page.getByText("Analítica ilustrativa").first().waitFor();
  await caso(g, "Analítica: gráfico, filtros y rótulos de simulación", async () => {
    await page.locator(".recharts-surface").first().waitFor();
    await page.getByText("Datos simulados").first().waitFor();
    await page.getByText(/no es un modelo de ia entrenado/i).first().waitFor();
    for (const f of ["Solo hoy", "Solo mañana", "Hoy y mañana"]) {
      await page.getByLabel("Filtrar periodo").click();
      await page.getByRole("option", { name: f }).click();
      await page.waitForTimeout(200);
      await sinBasura(page);
    }
    const t = await page.locator("main").innerText();
    if (/interfaz pública|Mañ\.|Cen\./.test(t)) throw new Error("queda jerga o abreviatura");
    const pre = await cifra(page, "Indicadores de consumo", "Preparadas hoy");
    if (pre !== 1200) throw new Error("preparadas " + pre);
  });
  await caso(g, "Analítica: refleja cambios del Centro de control y F5", async () => {
    await irPorMenuAdmin(page, "Centro de control");
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(500);
    await irPorMenuAdmin(page, "Analítica");
    await page.getByText("Analítica ilustrativa").first().waitFor();
    const d = await cifra(page, "Indicadores de consumo", "Sobrantes / disponibles");
    await page.reload({ waitUntil: "networkidle" });
    await page.locator(".recharts-surface").first().waitFor();
    const d2 = await cifra(page, "Indicadores de consumo", "Sobrantes / disponibles");
    if (d !== d2) throw new Error(`${d} vs ${d2} tras F5`);
    await reiniciar(page);
    return `sobrantes hoy ${d}`;
  });

  // Tras usar las P1, el P0 sin reiniciar no se rompe (sin cifras fijas).
  await caso(g, "P0 sin reiniciar tras usar las P1: puerta, estudiante y simulaciones sin errores", async () => {
    await irPorMenuAdmin(page, "Servicios y cupos");
    await abrirEdicion(page);
    await ed.getByRole("button", { name: "+10", exact: true }).click();
    await motivo.fill("Prueba P0");
    await aplicar.click();
    await page.waitForTimeout(500);
    await cerrarEdicion(page);
    await irPorBarra(page, "Operador");
    await page.getByRole("button", { name: /usar carnet demo/i }).click();
    await page.getByText("VÁLIDA", { exact: true }).waitFor();
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    await sinBasura(page);
    await irPorBarra(page, "Administrador");
    for (const b of ["vencimiento", "alta demanda", "dos personas"]) {
      await page.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
      await page.waitForTimeout(550);
      await identidad(page);
    }
    await sinBasura(page);
  });
  await page.close();
}

/** Correcciones A1-C3: topes, paginación, aviso de liberadas, cambio de servicio y singulares. */
async function revisionA1C3(ctx) {
  const g = "A1-C3";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/admin/cupos/");
  await reiniciar(page);
  await page.getByText("Servicios, turnos y cupos").first().waitFor();
  // O1-C (I, J): el ajuste y los turnos viven en la ventana de edición.
  const ed = page.getByRole("dialog", { name: /^editar almuerzo de hoy$/i });
  const aplicar = ed.getByRole("button", { name: /aplicar ajuste/i });
  const cantidad = ed.getByLabel(/variación de raciones/i);
  const motivo = ed.getByLabel(/motivo del ajuste/i);
  const turno = () => page.getByRole("dialog", { name: "Editar turno" });

  await caso(g, "Topes: 100000 en el ajuste y en un turno se bloquean con explicación, sin cambios", async () => {
    await abrirEdicion(page);
    await cantidad.fill("100000");
    if (!(await aplicar.isDisabled())) throw new Error("ajuste 100000 habilitado");
    await ed.getByText(/no puede pasar de 2000 raciones/i).first().waitFor();
    if ((await cantidad.getAttribute("max")) !== "1500") throw new Error("max del ajuste " + (await cantidad.getAttribute("max")));
    await cantidad.fill("0");
    await ed.getByRole("button", { name: /editar turno/i }).nth(1).click();
    const d = turno();
    await d.locator("#turno-capacidad").fill("100000");
    const bloqueado = await d.getByRole("button", { name: /guardar turno/i }).isDisabled();
    await d.getByText(/como máximo 1000 sitios/i).first().waitFor();
    const max = await d.locator("#turno-capacidad").getAttribute("max");
    await d.getByRole("button", { name: /cancelar/i }).click();
    await d.waitFor({ state: "hidden" });
    if (!bloqueado) throw new Error("turno 100000 habilitado");
    if (max !== "1000") throw new Error("max del turno " + max);
    const s = await estado(page);
    if (s.ajustes?.length || (s.eventos || []).some((e) => e.tipo === "TURNO_EDITADO")) throw new Error("hubo cambios");
  });

  await caso(g, "Topes: los cuatro turnos a 1000 y la capacidad al máximo (2000) se aceptan", async () => {
    for (let i = 0; i < 4; i++) {
      await ed.getByRole("button", { name: /editar turno/i }).nth(i).click();
      const d = turno();
      await d.locator("#turno-capacidad").fill("1000");
      await d.getByRole("button", { name: /guardar turno/i }).click();
      await d.waitFor({ state: "hidden" });
    }
    await cantidad.fill("1500");
    await motivo.fill("Prueba de tope");
    await aplicar.click();
    await page.waitForTimeout(500);
    const cap = await capacidadGuardada(page);
    if (cap !== 2000) throw new Error("capacidad " + cap);
    await cantidad.fill("1");
    if (!(await aplicar.isDisabled())) throw new Error("+1 permitido por encima del tope");
    await cantidad.fill("0");
    await sinBasura(page);
    // Con cifras de cuatro dígitos la ventana no desborda a lo ancho.
    const anchos = await ed.evaluate((n) => [n.scrollWidth, n.clientWidth]);
    if (anchos[0] > anchos[1] + 1) throw new Error(`la ventana desborda: ${anchos.join(" > ")}`);
    await cerrarEdicion(page);
    return `capacidad ${cap}`;
  });

  await caso(g, "Topes: con todo al máximo, alta demanda, vencimiento y dos a la vez responden rápido", async () => {
    await irPorMenuAdmin(page, "Centro de control");
    await page.getByText("Centro de control").first().waitFor();
    await page.evaluate(() => {
      window.__tareaLarga = 0;
      try {
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) window.__tareaLarga = Math.max(window.__tareaLarga, e.duration);
        }).observe({ type: "longtask", buffered: false });
      } catch { /* sin soporte */ }
    });
    const tiempos = [];
    for (const [b, texto] of [["alta demanda", /alta demanda simulada/i], ["vencimiento", null], ["dos personas", /resultado: dos solicitudes/i]]) {
      const t0 = Date.now();
      await page.getByRole("button", { name: new RegExp("simular " + b, "i") }).click();
      if (texto) await page.getByText(texto).first().waitFor({ timeout: 5000 });
      else await page.waitForTimeout(50);
      tiempos.push(`${b} ${Date.now() - t0} ms`);
      await page.waitForTimeout(300);
      await identidad(page);
    }
    const larga = await page.evaluate(() => window.__tareaLarga);
    if (larga > 500) throw new Error(`tarea larga de ${Math.round(larga)} ms · ${tiempos.join(", ")}`);
    const tam = await page.evaluate(() => (localStorage.getItem("uni-comedor-v2") || "").length);
    if (tam > 2_000_000) throw new Error("estado guardado de " + tam + " caracteres");
    await sinBasura(page);
    return `${tiempos.join(", ")} · tarea más larga ${Math.round(larga)} ms · estado ${Math.round(tam / 1024)} KB`;
  });

  await reiniciar(page);
  await irPorMenuAdmin(page, "Servicios y cupos");
  await page.getByText("Servicios, turnos y cupos").first().waitFor();
  await caso(g, "Cambio de servicio con la alerta visible: la alerta no pasa al nuevo servicio", async () => {
    // O1-C (J): el cambio se hace con el selector de la ventana.
    await abrirEdicion(page);
    await aplicar.click();
    await ed.getByText("Ajuste rechazado").first().waitFor();
    await ed.getByLabel("Servicio a editar").click();
    await page.getByRole("option", { name: "Desayuno de hoy" }).click();
    const des = page.getByRole("dialog", { name: /^editar desayuno de hoy$/i });
    await des.waitFor();
    await page.waitForTimeout(250);
    if (await des.getByText("Ajuste rechazado").first().isVisible().catch(() => false)) throw new Error("alerta del almuerzo sigue visible");
    await des.getByLabel("Servicio a editar").click();
    await page.getByRole("option", { name: "Almuerzo de hoy" }).click();
    await ed.waitFor();
    await page.waitForTimeout(250);
    if (await ed.getByText("Ajuste rechazado").first().isVisible().catch(() => false)) throw new Error("alerta reaparece");
    await cerrarEdicion(page);
  });

  await caso(g, "Lista corta (21 reservas): vencer desde el Centro de control libera una y la pantalla de Espera sigue oculta", async () => {
    // Antes: paginación de la tabla de Espera (pantalla oculta en O1-C, L; su paginación sigue cubierta
    // por las pruebas unitarias de PantallaAdminEspera). Aquí: con la lista recortada, el vencimiento
    // del Centro de control funciona y la dirección de Espera no muestra la pantalla.
    await guardarEstado(page, `let q = 21; s.reservas = s.reservas.filter((r) => !(r.servicioId === "hoy-almuerzo" && r.estado === "CONFIRMADA") || q-- > 0); return s;`);
    await irA(page, "/comedor/admin/espera/");
    await page.waitForURL(/\/comedor\/admin\/?(\?.*)?$/, { timeout: 5000 });
    await page.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    const r0 = enAlmuerzo(await estado(page), "CONFIRMADA").length;
    await page.getByRole("button", { name: /simular vencimiento/i }).click();
    await page.waitForTimeout(500);
    const r1 = enAlmuerzo(await estado(page), "CONFIRMADA").length;
    if (r1 !== r0 - 1) throw new Error(`confirmadas ${r0}→${r1}`);
    await identidad(page);
    return `confirmadas ${r0}→${r1}`;
  });

  await caso(g, "Singular: nada de «1 libres/registros» en las pantallas visibles", async () => {
    // Antes también buscaba un código en Espera (pantalla oculta); el resto del barrido sigue igual.
    const textos = [];
    for (const ruta of ["/comedor/admin/cupos/", "/comedor/admin/analitica/", "/comedor/admin/"]) {
      await irA(page, ruta);
      await page.waitForTimeout(400);
      textos.push(await page.locator("main").innerText());
    }
    const malo = textos.join("\n").match(/\b1 (libres|registros|reservas|servicios|raciones|sitios)\b/);
    if (malo) throw new Error("plural con 1: " + malo[0]);
  });

  await caso(g, "Aviso de liberadas: en un servicio no abierto vencer no publica aviso", async () => {
    // Antes: el botón «Avisar raciones liberadas» de Espera deshabilitado. Ahora el aviso sale solo al
    // vencer y únicamente con el servicio abierto (O1-C, L).
    await irA(page, "/comedor/admin/");
    await reiniciar(page);
    const res = [];
    for (const t of ["Cena", "Desayuno"]) {
      await page.getByLabel("Tipo de servicio").click();
      await page.getByRole("option", { name: t }).click();
      await page.waitForTimeout(200);
      const b = page.getByRole("button", { name: /simular vencimiento/i });
      if (await b.isEnabled()) {
        await b.click();
        await page.waitForTimeout(400);
      }
      if ((await estado(page)).avisoLiberadas) throw new Error(`aviso publicado en ${t}`);
      res.push(`${t}: ${(await b.isEnabled()) ? "botón activo, sin aviso" : "botón deshabilitado"}`);
      await sinBasura(page);
    }
    await page.getByLabel("Tipo de servicio").click();
    await page.getByRole("option", { name: "Almuerzo" }).click();
    return res.join(" · ");
  });

  await caso(g, "Aviso de liberadas: tras agotar el almuerzo la banda del estudiante desaparece", async () => {
    await reiniciar(page);
    await page.getByRole("button", { name: /simular vencimiento/i }).click();
    await page.waitForTimeout(400);
    await irPorBarra(page, "Estudiante");
    await page.getByText(/hay cupos liberados/i).first().waitFor();
    await irPorBarra(page, "Administrador");
    await page.getByText("Centro de control").first().waitFor();
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(500);
    await page.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await page.waitForTimeout(500);
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    await page.waitForTimeout(300);
    if (await page.getByText(/hay cupos liberados/i).first().isVisible().catch(() => false)) throw new Error("banda visible con el servicio agotado");
    await sinBasura(page);
    await irPorBarra(page, "Administrador");
    await reiniciar(page);
  });
  await page.close();
}

/** Correcciones A1-C4: vigencia única del aviso, página fijada al encogerse la lista y plurales con 1 / −1. */
async function revisionA1C4(ctx) {
  const g = "A1-C4";
  const page = await ctx.newPage();
  vigilar(page);
  const banda = () => page.getByText(/hay cupos liberados/i).first().isVisible().catch(() => false);
  async function irEstudiante() {
    await irPorBarra(page, "Estudiante");
    await page.getByText("Almuerzo de hoy").first().waitFor();
    await page.waitForTimeout(300);
  }
  async function enCentro(...botones) {
    await irPorBarra(page, "Administrador");
    await page.waitForURL(/\/comedor\/admin\/(\?.*)?$/);
    await page.getByRole("heading", { name: "Centro de control" }).first().waitFor();
    for (const b of botones) {
      await page.getByRole("button", { name: b }).click();
      await page.waitForTimeout(500);
    }
  }
  await irA(page, "/comedor/admin/");
  await reiniciar(page);

  await caso(g, "Aviso: al cerrar el servicio la banda se va y al reabrir no resucita", async () => {
    // Antes se publicaba con «Avisar raciones liberadas» en Espera; ahora lo publica el vencimiento (O1-C, L).
    await enCentro(/simular vencimiento/i);
    await irEstudiante();
    if (!(await banda())) throw new Error("el vencimiento no publicó el aviso");
    await enCentro(/^cerrar reservas$/i);
    await irEstudiante();
    if (await banda()) throw new Error("banda con el servicio cerrado");
    await enCentro(/^abrir reservas$/i);
    await irEstudiante();
    if (await banda()) throw new Error("la banda resucitó al reabrir");
  });

  await caso(g, "Aviso: al agotar se borra; un vencimiento posterior publica uno nuevo (regla O1-C)", async () => {
    // Regla cambiada en O1-C: antes un vencimiento tras agotar no traía el aviso de vuelta (era manual);
    // ahora cada vencimiento con el servicio abierto publica su propio aviso, con la hora de ese vencimiento.
    await enCentro(/simular alta demanda/i, /simular dos personas a la vez/i);
    await irEstudiante();
    if (await banda()) throw new Error("banda con 0 disponibles");
    if ((await estado(page)).avisoLiberadas !== null) throw new Error("aviso guardado con 0 disponibles");
    await enCentro(/simular vencimiento/i);
    const s = await estado(page);
    if (!s.avisoLiberadas || s.avisoLiberadas.servicioId !== ALM || !(s.avisoLiberadas.hora <= s.reloj)) throw new Error("aviso: " + JSON.stringify(s.avisoLiberadas));
    await irEstudiante();
    if (!(await banda())) throw new Error("sin banda tras el nuevo vencimiento");
    await sinBasura(page);
  });

  await caso(g, "Singular: «1 disponible» en la reserva de la estudiante; nada de «1 retenidas/entregadas» en el Centro de control", async () => {
    // Tras el vencimiento queda 1 disponible en el almuerzo.
    await page.getByRole("button", { name: /reservar ración/i }).click();
    await page.getByText(/· 1 disponible\b/).first().waitFor();
    await irA(page, "/comedor/admin/");
    await reiniciar(page);
    const t = await page.locator("main").innerText();
    if (/\b1 (disponibles|retenidas|entregadas|reservas)\b/.test(t)) throw new Error(t.match(/\b1 \w+/)[0]);
  });

  await caso(g, "Singular: ajuste −1 → «(-1 ración)» y alta demanda con 6 libres → «1 reserva nueva»", async () => {
    await irPorMenuAdmin(page, "Servicios y cupos");
    await page.getByText("Servicios, turnos y cupos").first().waitFor();
    const ed = await abrirEdicion(page);
    const cantidad = ed.getByLabel(/variación de raciones/i);
    const motivo = ed.getByLabel(/motivo del ajuste/i);
    const aplicar = ed.getByRole("button", { name: /aplicar ajuste/i });
    await cantidad.fill("-1");
    await motivo.fill("Prueba singular");
    await aplicar.click();
    await page.locator("[data-sonner-toast]").filter({ hasText: "(-1 ración)" }).first().waitFor();
    await cantidad.fill("-53");
    await motivo.fill("Dejar 6 libres");
    await aplicar.click();
    await page.waitForTimeout(500);
    await cerrarEdicion(page);
    await enCentro(/simular alta demanda/i);
    const s = await estado(page);
    const ev = s.eventos.filter((e) => e.tipo === "ALTA_DEMANDA").pop();
    if (!ev || ev.detalle !== "Alta demanda simulada: 1 reserva nueva") throw new Error(ev ? ev.detalle : "sin evento");
    await reiniciar(page);
  });

  await caso(g, "Lista corta: tras dos vencimientos y una reserva nueva la cuenta cuadra (antes: paginación de Espera)", async () => {
    // La paginación de la tabla de Espera queda cubierta por las pruebas unitarias (pantalla oculta, O1-C, L).
    await guardarEstado(page, `let q = 21; s.reservas = s.reservas.filter((r) => !(r.servicioId === "hoy-almuerzo" && r.estado === "CONFIRMADA") || q-- > 0); return s;`);
    await page.reload({ waitUntil: "networkidle" });
    await enCentro(/simular vencimiento/i, /simular vencimiento/i, /simular alta demanda/i);
    await identidad(page);
    await sinBasura(page);
    await reiniciar(page);
  });
  await page.close();
}

/** O1-C: observaciones de Erick (A–L). Un caso por cambio visible. */
async function revisionO1C(ctx, browser) {
  const g = "O1-C";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/estudiante/");
  await reiniciar(page);

  await caso(g, "A/B/C Estudiante: banda breve de disponibilidad, sin reloj 12:25 ni bloque granate grande", async () => {
    const banda = page.getByRole("region", { name: "Disponibilidad del servicio" });
    const t = (await banda.innerText()).replace(/\s+/g, " ");
    if (!/60 disponibles/.test(t) || !/Atención 12:00 · Reservas/.test(t)) throw new Error("banda: " + t);
    const alto = (await banda.boundingBox()).height;
    if (alto > 120) throw new Error(`la banda mide ${Math.round(alto)} px de alto`);
    if (/12:25/.test(await page.locator("main").innerText())) throw new Error("sigue el reloj 12:25");
    const fondo = await banda.evaluate((n) => getComputedStyle(n.firstElementChild || n).backgroundColor);
    return `${t.slice(0, 70)} · ${Math.round(alto)} px · fondo ${fondo}`;
  });
  await caso(g, "B Estudiante: el menú va antes de «Reservar ración»", async () => {
    const menu = await page.getByText("Menú del servicio").first().boundingBox();
    const reservar = await page.getByRole("button", { name: /reservar ración/i }).boundingBox();
    if (!(menu.y < reservar.y)) throw new Error(`menú y=${menu.y} · reservar y=${reservar.y}`);
  });
  await caso(g, "E Estudiante: «Información nutricional de muestra» cerrada; se abre y cierra con teclado", async () => {
    const b = page.getByRole("button", { name: /información nutricional de muestra/i });
    if ((await b.getAttribute("aria-expanded")) !== "false") throw new Error("abierta al inicio");
    if (await page.getByText("Energía").count()) throw new Error("tabla visible con el desplegable cerrado");
    await b.focus();
    await page.keyboard.press("Enter");
    await page.getByText("Energía").first().waitFor();
    if ((await b.getAttribute("aria-expanded")) !== "true") throw new Error("no se abrió");
    await page.keyboard.press("Space");
    await page.waitForTimeout(150);
    if (await page.getByText("Energía").count()) throw new Error("no se cerró con Espacio");
  });

  await caso(g, "G Reiniciar: un solo «Reiniciar demo» (icono de la barra) que pide confirmación; Cancelar y Escape no reinician", async () => {
    await irA(page, "/comedor/admin/");
    const n = await page.getByRole("button", { name: /reiniciar demo/i }).count();
    if (n !== 1) throw new Error(`botones «Reiniciar demo»: ${n}`);
    await page.getByRole("button", { name: /simular alta demanda/i }).click();
    await page.waitForTimeout(400);
    const d0 = await cifra(page, "Indicadores del servicio", "Disponibles");
    const icono = page.getByRole("button", { name: /reiniciar demo/i });
    const dlg = page.getByRole("dialog", { name: "Reiniciar la demo" });
    await icono.click();
    await dlg.getByText(/se pierden las reservas, entregas y ajustes/i).waitFor();
    await dlg.getByRole("button", { name: "Cancelar" }).click();
    await dlg.waitFor({ state: "hidden" });
    await icono.click();
    await dlg.waitFor();
    await page.keyboard.press("Escape");
    await dlg.waitFor({ state: "hidden" });
    await page.waitForTimeout(200);
    if (!(await page.evaluate(() => /reiniciar demo/i.test(document.activeElement?.getAttribute("aria-label") || "")))) throw new Error("el foco no volvió al icono");
    if ((await cifra(page, "Indicadores del servicio", "Disponibles")) !== d0) throw new Error("se reinició sin confirmar");
    await icono.click();
    await dlg.getByRole("button", { name: "Reiniciar ahora" }).click();
    await page.locator("[data-sonner-toast]").filter({ hasText: "Demo reiniciada" }).first().waitFor();
    const d1 = await cifra(page, "Indicadores del servicio", "Disponibles");
    if (d1 !== 60) throw new Error("disponibles tras reiniciar " + d1);
    return `disponibles ${d0} → ${d1}`;
  });

  // D2-2 (Demo2, auditoría §2): la bitácora de actividad de la puerta ahora empieza ABIERTA (antes O1-C H: cerrada).
  await caso(g, "H Centro de control: «Bitácora reciente» abierta al entrar (D2-2); desplaza dentro de su recuadro", async () => {
    const b = page.getByRole("button", { name: /bitácora reciente/i });
    if ((await b.getAttribute("aria-expanded")) !== "true") throw new Error("cerrada al inicio (D2-2 pide abierta)");
    if ((await b.evaluate((n) => n.parentElement.tagName)) !== "H2") throw new Error("el botón no está dentro de un h2");
    const cuerpo = page.getByRole("region", { name: "Bitácora reciente (desplazable)" });
    await cuerpo.waitFor();
    const r = await cuerpo.evaluate((n) => ({ y: getComputedStyle(n).overflowY, tab: n.tabIndex, alto: n.clientHeight }));
    if (r.y !== "auto" || r.tab !== 0) throw new Error(JSON.stringify(r));
    // Se puede plegar y volver a abrir.
    await b.click();
    if ((await b.getAttribute("aria-expanded")) !== "false") throw new Error("no se pliega");
    await b.click();
    return `alto ${r.alto} px`;
  });
  await caso(g, "L Centro de control: «No recogidas» explica «Liberadas al vencer» en una línea", async () => {
    const det = page.getByText("Liberadas al vencer").first();
    await det.waitFor();
    const h = (await det.boundingBox()).height;
    if (h > 24) throw new Error(`el detalle ocupa ${Math.round(h)} px (dos líneas)`);
  });

  await caso(g, "F Puerta: código inválido con el texto y el código leído alineados a la izquierda", async () => {
    await irA(page, "/comedor/operador/");
    await escribirEnLector(page, "<script>%$#&*¿¡ñ12345678901234567890");
    await page.getByText("CÓDIGO NO VÁLIDO").first().waitFor();
    const xs = [];
    for (const l of [page.getByText("CÓDIGO NO VÁLIDO").first(), page.getByText("Código leído").first()]) xs.push(Math.round((await l.boundingBox()).x));
    if (Math.abs(xs[0] - xs[1]) > 1) throw new Error("x: " + xs.join(" / "));
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error("desborde horizontal");
    return "x=" + xs[0];
  });
  await caso(g, "F Puerta: «Últimas entregas» desplaza dentro de su recuadro (no alarga la página)", async () => {
    const reg = page.getByRole("region", { name: "Últimas entregas (desplazable)" });
    const r = await reg.evaluate((n) => ({ y: getComputedStyle(n).overflowY, alto: n.clientHeight, total: n.scrollHeight, tab: n.tabIndex }));
    if (r.y !== "auto" || r.tab !== 0 || r.alto > 300) throw new Error(JSON.stringify(r));
    return `alto ${r.alto} de ${r.total}`;
  });
  await page.close();

  // I/J Ventana de edición solo con teclado, en los tres tamaños pedidos.
  for (const [w, h] of [[1366, 768], [1280, 720], [390, 844]]) {
    const c = await browser.newContext({ viewport: { width: w, height: h } });
    const p = await c.newPage();
    vigilar(p);
    await caso(g, `I/J ${w}x${h}: ventana de edición solo con teclado (foco atrapado, Escape dos veces, vuelve a «Editar»)`, async () => {
      await irA(p, "/comedor/admin/cupos/?reiniciar=1");
      await p.getByText("Servicios, turnos y cupos").first().waitFor();
      await p.getByRole("button", { name: /^editar almuerzo de hoy$/i }).focus();
      await p.keyboard.press("Enter");
      const d = p.getByRole("dialog", { name: /^editar almuerzo de hoy$/i });
      await d.waitFor();
      await p.waitForTimeout(300);
      for (let i = 0; i < 45; i++) {
        await p.keyboard.press("Tab");
        if (!(await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]")))) throw new Error(`el foco salió de la ventana al Tab n.º ${i + 1}`);
      }
      await p.keyboard.press("Shift+Tab");
      if (!(await p.evaluate(() => !!document.activeElement?.closest("[role=dialog]")))) throw new Error("el foco salió con Shift+Tab");
      // Ventana anidada «Editar turno» con Enter y vuelta con Escape.
      await d.getByRole("button", { name: /editar turno/i }).nth(1).focus();
      await p.keyboard.press("Enter");
      await p.getByRole("dialog", { name: "Editar turno" }).waitFor();
      await p.keyboard.press("Escape");
      await p.getByRole("dialog", { name: "Editar turno" }).waitFor({ state: "hidden" });
      await p.waitForTimeout(250);
      if (!(await d.isVisible())) throw new Error("Escape cerró también la ventana de edición");
      if ((await p.evaluate(() => document.activeElement?.getAttribute("data-editar-turno"))) == null)
        throw new Error("foco tras el primer Escape: " + (await p.evaluate(() => document.activeElement?.tagName)));
      const geo = await d.evaluate((n) => {
        const b = n.getBoundingClientRect();
        const rot = document.querySelector("[role=note]")?.getBoundingClientRect();
        return { top: Math.round(b.top), bottom: Math.round(b.bottom), sw: n.scrollWidth, cw: n.clientWidth, rotulo: rot ? Math.round(rot.bottom) : 0, doc: document.documentElement.scrollWidth, vw: innerWidth };
      });
      if (geo.top < geo.rotulo) throw new Error(`la ventana empieza bajo el rótulo DEMO (${geo.top} < ${geo.rotulo})`);
      if (geo.bottom > h) throw new Error(`la ventana se sale por abajo (${geo.bottom} > ${h})`);
      if (geo.sw > geo.cw + 1 || geo.doc > geo.vw + 1) throw new Error("desborde horizontal " + JSON.stringify(geo));
      await p.keyboard.press("Escape");
      await d.waitFor({ state: "hidden" });
      await p.waitForTimeout(250);
      const f = await p.evaluate(() => document.activeElement?.getAttribute("aria-label"));
      if (!/^editar almuerzo de hoy$/i.test(f || "")) throw new Error("foco tras el segundo Escape: " + f);
      await sinBasura(p);
      return `ventana ${geo.top}–${geo.bottom} px (rótulo hasta ${geo.rotulo})`;
    });
    await c.close();
  }
}

/** O1-C2: correcciones de la auditoría cruzada de O1-C. */
async function revisionO1C2(ctx, browser) {
  const g = "O1-C2";
  const page = await ctx.newPage();
  vigilar(page);
  await irA(page, "/comedor/operador/");
  await reiniciar(page);

  await caso(g, "Menor 3: SIN_RESERVA en la bitácora con texto neutro; «ofrecer atención convencional» no se lee en ninguna pantalla", async () => {
    await esperarCarnet(page);
    const [libre] = await sinRacionAlmuerzo(page);
    await escribirEnLector(page, libre);
    await page.getByText("SIN RESERVA").first().waitFor();
    const vistos = [];
    for (const ruta of ["/comedor/operador/", "/comedor/admin/", "/comedor/admin/cupos/", "/comedor/admin/analitica/", "/comedor/estudiante/"]) {
      await irA(page, ruta);
      if (ruta === "/comedor/admin/") await desplegar(page, /bitácora reciente/i);
      if (ruta === "/comedor/admin/cupos/") await desplegar(page, /registro de cambios/i);
      await page.waitForTimeout(200);
      const t = await page.locator("body").innerText();
      if (/ofrecer atención convencional/i.test(t)) throw new Error("se lee «ofrecer atención convencional» en " + ruta);
      if (ruta === "/comedor/admin/") {
        await page.getByRole("region", { name: "Bitácora reciente (desplazable)" }).getByText(`${libre}: Sin reserva en este servicio`).first().waitFor();
        vistos.push("bitácora neutra");
      }
    }
    return `${libre} · ${vistos.join(", ")}`;
  });
  await caso("O1-C3", "Interruptor apagado: ningún rótulo «convencional» en pantallas visibles y «Modalidad» suma el total entregado", async () => {
    for (const ruta of ["/comedor/operador/", "/comedor/admin/", "/comedor/admin/cupos/", "/comedor/admin/analitica/", "/comedor/estudiante/"]) {
      await irA(page, ruta);
      if (ruta === "/comedor/admin/") await desplegar(page, /bitácora reciente/i);
      if (ruta === "/comedor/admin/cupos/") await desplegar(page, /registro de cambios/i);
      await page.waitForTimeout(200);
      const t = await page.locator("body").innerText();
      const m = t.split(/\r?\n/).find((l) => /convencional/i.test(l));
      if (m) throw new Error(`«${m.trim()}» en ${ruta}`);
    }
    await irA(page, "/comedor/admin/");
    const sec = page.locator("section", { has: page.getByRole("heading", { name: "Modalidad", exact: true }) });
    const t = await sec.innerText();
    const num = (re) => Number((t.match(re) || [])[1]);
    const comedor = num(/Comer en el comedor\s+(\d+)/), llevar = num(/Para llevar\s+(\d+)/);
    const pc = num(/Comer en el comedor\s+\d+ \((\d+)%\)/), pl = num(/Para llevar\s+\d+ \((\d+)%\)/);
    // El detalle del indicador «Entregadas» (En comedor X · Para llevar Y) debe dar la misma suma que las filas.
    const det = (await page.getByText(/^En comedor \d+ · Para llevar \d+$/).first().innerText()).match(/(\d+) · Para llevar (\d+)/);
    const kpi = Number(det[1]) + Number(det[2]);
    if (!(comedor + llevar > 0) || comedor + llevar !== kpi || pc + pl !== 100) throw new Error(JSON.stringify({ comedor, llevar, pc, pl, kpi }));
    return `${comedor} + ${llevar} = ${kpi} · ${pc}% + ${pl}%`;
  });
  await caso(g, "Menor 2: «Bitácora reciente» muestra «Actor» como columna en escritorio (1366 px)", async () => {
    await irA(page, "/comedor/admin/");
    await desplegar(page, /bitácora reciente/i);
    const cab = page.getByRole("region", { name: "Bitácora reciente (desplazable)" }).getByRole("columnheader", { name: "Actor" });
    if (!(await cab.isVisible())) throw new Error("la columna Actor no se ve");
  });
  await caso(g, "Menor 1: los desplegables solo llevan aria-controls cuando están abiertos y apuntan a un cuerpo que existe", async () => {
    const b = page.getByRole("button", { name: /bitácora reciente/i });
    if ((await b.getAttribute("aria-expanded")) !== "true") await b.click();
    const id = await b.getAttribute("aria-controls");
    if (!id || !(await page.locator(`[id="${id}"]`).count())) throw new Error("abierto sin cuerpo: " + id);
    await b.click();
    if ((await b.getAttribute("aria-controls")) !== null) throw new Error("cerrado con aria-controls");
  });
  await page.close();

  // Importante 1: a 390×844 nada se sale de la ventana de edición (atajos de capacidad incluidos).
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const p = await c.newPage();
    vigilar(p);
    await caso(g, "Importante 1: 390x844, nada desborda dentro de la ventana de edición (atajos −25 … +25 dentro de su tarjeta)", async () => {
      await irA(p, "/comedor/admin/cupos/?reiniciar=1");
      const d = await abrirEdicion(p);
      await d.getByText("Ajuste de capacidad").scrollIntoViewIfNeeded();
      // Medir con la animación de apertura terminada (durante el zoom de entrada todo se ve corrido).
      await d.evaluate((n) => Promise.all(n.getAnimations({ subtree: true }).map((a) => a.finished)));
      const r = await d.evaluate((dlg) => {
        const caja = dlg.getBoundingClientRect();
        const fuera = [];
        for (const el of dlg.querySelectorAll("*")) {
          const r0 = el.getBoundingClientRect();
          if (r0.width === 0 || r0.height === 0) continue;
          // Parte visible: recortada por los contenedores que ocultan su desborde (p. ej. el relleno de la barra de progreso).
          let l = r0.left, rr = r0.right;
          for (let a = el.parentElement; a && a !== dlg; a = a.parentElement) {
            if (getComputedStyle(a).overflowX !== "visible") { const ra = a.getBoundingClientRect(); l = Math.max(l, ra.left); rr = Math.min(rr, ra.right); }
          }
          if (rr - l <= 0) continue;
          const b = { left: l, right: rr };
          if (b.left < caja.left - 1 || b.right > caja.right + 1) fuera.push(`${el.tagName}「${(el.innerText || "").trim().slice(0, 16)}」${Math.round(b.left)}–${Math.round(b.right)}`);
        }
        const atajos = [...dlg.querySelectorAll("button")].filter((x) => /^[+-]\d+$/.test(x.innerText.trim()));
        const tarjeta = atajos[0]?.closest("section")?.getBoundingClientRect();
        const atajoFuera = atajos.filter((x) => { const b = x.getBoundingClientRect(); return b.right > tarjeta.right - 1 || b.left < tarjeta.left + 1; }).map((x) => x.innerText);
        return { fuera: fuera.slice(0, 5), atajos: atajos.length, atajoFuera, sw: dlg.scrollWidth, cw: dlg.clientWidth, doc: document.documentElement.scrollWidth, vw: innerWidth };
      });
      if (r.atajos !== 4) throw new Error("atajos encontrados: " + r.atajos);
      if (r.atajoFuera.length) throw new Error("atajos fuera de su tarjeta: " + r.atajoFuera.join(", "));
      if (r.fuera.length || r.sw > r.cw + 1 || r.doc > r.vw + 1) throw new Error(JSON.stringify(r));
      return `4 atajos dentro · ventana ${r.cw} px`;
    });
    await c.close();
  }

  // Importante 2: «Editar turno» con poco alto y el recuadro de bloqueo visible.
  // «peor caso»: 80 px menos de alto, lo que ocupa el aviso de error del guardado encima del recuadro de bloqueo
  // (ese aviso solo sale si el estado cambia entre la vista y el guardado; no se puede provocar desde la pantalla).
  for (const t of [{ n: "1280x480", w: 1280, h: 480, dsf: 1 }, { n: "1280x720 al 150%", w: 853, h: 480, dsf: 1.5 }, { n: "1280x720 al 150%, peor caso (−80 px)", w: 853, h: 400, dsf: 1.5 }]) {
    const c = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: t.dsf });
    const p = await c.newPage();
    vigilar(p);
    await caso(g, `Importante 2: ${t.n}, «Editar turno» bajo la franja DEMO y «Guardar turno» alcanzable con el bloqueo visible`, async () => {
      await irA(p, "/comedor/admin/cupos/?reiniciar=1");
      const d = await abrirEdicion(p);
      await d.getByRole("button", { name: /editar turno/i }).nth(1).click();
      const tu = p.getByRole("dialog", { name: "Editar turno" });
      await tu.waitFor();
      await tu.locator("#turno-capacidad").fill("100000");
      await tu.getByText(/como máximo 1000 sitios/i).first().waitFor();
      const geo = await tu.evaluate((n) => {
        const b = n.getBoundingClientRect();
        const rot = document.querySelector("[role=note]")?.getBoundingClientRect();
        return { top: Math.round(b.top), bottom: Math.round(b.bottom), rotulo: rot ? Math.round(rot.bottom) : 0, oy: getComputedStyle(n).overflowY };
      });
      if (geo.top < geo.rotulo) throw new Error(`la ventana empieza bajo el rótulo (${geo.top} < ${geo.rotulo})`);
      if (geo.bottom > t.h) throw new Error(`la ventana se sale por abajo (${geo.bottom} > ${t.h})`);
      const guardar = tu.getByRole("button", { name: /guardar turno/i });
      await guardar.scrollIntoViewIfNeeded();
      const bg = await guardar.boundingBox();
      if (!bg || bg.y < geo.rotulo || bg.y + bg.height > t.h) throw new Error("«Guardar turno» fuera de la vista: " + JSON.stringify(bg));
      // Con un valor válido se guarda de verdad desde ahí.
      await tu.locator("#turno-capacidad").fill("140");
      await guardar.click();
      await tu.waitFor({ state: "hidden" });
      const s = await estado(p);
      if (!(s.eventos || []).some((e) => e.tipo === "TURNO_EDITADO")) throw new Error("no se guardó el turno");
      return `ventana ${geo.top}–${geo.bottom} px (rótulo hasta ${geo.rotulo}, desplazamiento ${geo.oy})`;
    });
    await c.close();
  }
}

const TAMANOS = [
  { n: "390x844", w: 390, h: 844, dsf: 2, movil: true },
  { n: "1024x768", w: 1024, h: 768, dsf: 1 },
  { n: "1280x720", w: 1280, h: 720, dsf: 1 },
  { n: "1366x768", w: 1366, h: 768, dsf: 1 },
  { n: "1920x1080", w: 1920, h: 1080, dsf: 1 },
  { n: "1366x768 al 125%", w: 1093, h: 614, dsf: 1.25 },
  { n: "1366x768 al 150%", w: 911, h: 512, dsf: 1.5 },
  { n: "1280x720 al 150%", w: 853, h: 480, dsf: 1.5 },
];
async function tamanos(browser) {
  for (const t of TAMANOS) {
    const ctx = await browser.newContext({ viewport: { width: t.w, height: t.h }, deviceScaleFactor: t.dsf, isMobile: !!t.movil, hasTouch: !!t.movil });
    const page = await ctx.newPage();
    vigilar(page);
    for (const ruta of ["/comedor/estudiante/", "/comedor/operador/", "/comedor/admin/", "/comedor/admin/cupos/", "/comedor/admin/analitica/"]) {
      await caso("Tamaños", `${t.n} ${ruta}`, async () => {
        await irA(page, ruta);
        await page.waitForTimeout(300);
        const r = await page.evaluate(() => {
          const ancho = window.innerWidth;
          const desborde = document.documentElement.scrollWidth > ancho + 1;
          const cortados = [];
          for (const el of document.querySelectorAll("main *")) {
            const b = el.getBoundingClientRect();
            if (b.width === 0 || b.height === 0) continue;
            // El menú lateral en celular es una tira con desplazamiento horizontal a propósito (MarcoPanel).
            const tira = el.closest("nav");
            if (tira && ["auto", "scroll"].includes(getComputedStyle(tira).overflowX)) continue;
            if (b.right > ancho + 1 && getComputedStyle(el).position !== "fixed") cortados.push(el.tagName + "." + (el.className.baseVal ?? el.className).toString().slice(0, 40));
            if (el.scrollWidth > el.clientWidth + 2 && ["P", "SPAN", "H1", "H2", "H3", "BUTTON", "TD", "TH"].includes(el.tagName)) {
              const cs = getComputedStyle(el);
              if ((cs.overflowX !== "visible" || el.tagName === "BUTTON" || el.tagName === "P") && cs.textOverflow !== "ellipsis") cortados.push("texto cortado " + el.tagName + ": " + el.innerText.slice(0, 30));
            }
          }
          const chicos = [];
          for (const el of document.querySelectorAll("button, a[href], input, [role=tab], [role=radio], [role=combobox]")) {
            const b = el.getBoundingClientRect();
            if (b.width === 0 || b.height === 0) continue;
            if (b.height < 44 || b.width < 44) chicos.push(`${el.tagName}「${(el.innerText || el.getAttribute("aria-label") || el.id || "").trim().slice(0, 24)}」${Math.round(b.width)}x${Math.round(b.height)}`);
          }
          return { desborde, cortados: [...new Set(cortados)].slice(0, 6), chicos: [...new Set(chicos)] };
        });
        await sinBasura(page);
        if (r.desborde || r.cortados.length) throw new Error(`desborde=${r.desborde} ${r.cortados.join("; ")}`);
        return t.movil && r.chicos.length ? "objetivos <44px: " + r.chicos.join(", ") : "";
      });
    }
    await ctx.close();
  }
}

(async () => {
  const browser = await chromium.launch(process.env.CANAL ? { channel: process.env.CANAL, headless: true } : { executablePath: CHROME, headless: true });
  console.log(`Navegador: ${process.env.CANAL || "chromium de Playwright"} ${browser.version()}`);
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  // SOLO=P1 corre únicamente las pantallas P1 (para depurar rápido); sin la variable, todo.
  // SOLO=O1C corre únicamente los casos de las observaciones de Erick (O1-C).
  // SOLO=O1C2 corre solo las correcciones de la auditoría de O1-C.
  if (process.env.SOLO === "P1" || process.env.SOLO === "O1C" || process.env.SOLO === "O1C2") {
    if (process.env.SOLO === "P1") {
      await pantallasP1(ctx);
      await revisionA1C3(ctx);
      await revisionA1C4(ctx);
    }
    if (process.env.SOLO !== "O1C2") await revisionO1C(ctx, browser);
    await revisionO1C2(ctx, browser);
    await browser.close();
    if (avisosFuente.size) console.log("Precargas no usadas: " + [...avisosFuente].join(", "));
    const f = resultados.filter((r) => !r.ok);
    for (const r of f) console.log("FALLA", r.caso, r.detalle);
    console.log(`\nSOLO ${process.env.SOLO}: ${resultados.length} casos, ${f.length} fallas`);
    return;
  }
  for (let n = 1; n <= 3; n++) await recorrido(ctx, n, n === 3);
  await robustez(ctx);
  await ampliada(ctx);
  await pantallasP1(ctx);
  await revisionA1C3(ctx);
  await revisionA1C4(ctx);
  await revisionO1C(ctx, browser);
  await revisionO1C2(ctx, browser);
  // El guion P0 completo, con su reinicio inicial, tiene que seguir pasando tras usar las P1.
  {
    const p = await ctx.newPage();
    await irA(p, "/comedor/estudiante/");
    await reiniciar(p);
    await p.close();
  }
  await recorrido(ctx, "P0 tras P1", false);
  await ctx.close();
  // Celular: capturas del estudiante en 390x844
  const movil = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pm = await movil.newPage();
  vigilar(pm);
  await caso("Celular", "Estudiante 390x844: reserva con QR", async () => {
    await irA(pm, "/comedor/estudiante/");
    await reiniciar(pm);
    await captura(pm, "celular_estudiante_menu.png");
    await pm.getByRole("button", { name: /reservar ración/i }).click();
    await pm.getByRole("button", { name: /continuar al turno/i }).click();
    await pm.getByRole("radio", { name: /12:30 – 13:00/ }).click();
    await pm.getByRole("button", { name: /revisar resumen/i }).click();
    await pm.getByRole("button", { name: /confirmar reserva/i }).click();
    await pm.getByText(/tu carnet queda habilitado/i).waitFor();
    await captura(pm, "celular_estudiante_reserva.png");
    await reiniciar(pm);
  });
  await caso("Celular", "Estudiante 390x844: sin cupos → lista de espera", async () => {
    await irA(pm, "/comedor/admin/");
    await pm.getByRole("button", { name: /simular alta demanda/i }).click();
    await pm.waitForTimeout(600);
    await pm.getByRole("button", { name: /simular dos personas a la vez/i }).click();
    await pm.getByText(/resultado: dos solicitudes/i).waitFor();
    await captura(pm, "celular_admin_dos_a_la_vez.png");
    await irA(pm, "/comedor/estudiante/");
    await pm.getByText("No quedan raciones disponibles").waitFor();
    await captura(pm, "estudiante_sin_cupos.png");
    await pm.getByRole("button", { name: /entrar a lista de espera/i }).dblclick();
    await pm.getByText(/estás en la lista de espera \(puesto 4\)/i).waitFor();
    await pm.getByRole("tab", { name: "Desayuno" }).click();
    await pm.waitForTimeout(200);
    await captura(pm, "celular_desayuno_cerrado.png");
    await pm.getByRole("tab", { name: "Cena" }).click();
    await pm.waitForTimeout(200);
    await captura(pm, "celular_cena_planificada.png");
    await reiniciar(pm);
  });
  await movil.close();
  await tamanos(browser);
  await browser.close();
  if (erroresConsola.length > revisadosConsola) registrar("Consola", "Avisos o errores tras el último caso", false, erroresConsola.slice(revisadosConsola).join(" | ").slice(0, 300));
  if (avisosFuente.size) console.log("Precargas no usadas: " + [...avisosFuente].join(", "));
  if (SALIDA) fs.writeFileSync(SALIDA, JSON.stringify(resultados, null, 1));
  const fallas = resultados.filter((r) => !r.ok).length;
  console.log(`\nTOTAL ${resultados.length} casos, ${fallas} fallas`);
})();
