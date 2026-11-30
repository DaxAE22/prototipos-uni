// Batería de navegador del portal único (U1, verificada en V3).
// Uso: [CANAL=msedge|chrome] node docs/revision/portal/bateria_portal.cjs <base> [salida.json]
//   <base>: dirección de la copia compilada servida, p. ej. con
//           node scripts/servir-demo.mjs --puerto 4983 --raiz <copia de out> --sin-navegador
//   PLAYWRIGHT: ruta al paquete playwright si no está instalado en el proyecto.
// Sin ventana. Código de salida 0 si todos los casos PASAN.
const { chromium } = (() => {
  for (const p of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"]) {
    if (!p) continue;
    try { return require(p); } catch { /* siguiente */ }
  }
  throw new Error("No se encuentra playwright: define PLAYWRIGHT con la ruta del paquete");
})();
const fs = require("fs");

const BASE = (process.argv[2] || "http://127.0.0.1:4983").replace(/\/$/, "");
const SALIDA = process.argv[3];
const CANAL = process.env.CANAL || "msedge";
// Demo2 (D2-1): la portada muestra solo las dos apps independientes; INTRALU y Mesa de Partes quedan
// ocultas (rutasVisibles) y su dirección lleva a la portada. Casos ajustados por diseño, no por falla.
const TITULO = "Comedor UNI y La Burra UNI";
const OCULTAS = ["/integracion/intralu/", "/integracion/mesa-de-partes/"];
const TARJETAS = [
  { titulo: "Comedor UNI", ruta: "/comedor/estudiante/", distintivo: "Demostración navegable", boton: "Abrir demo" },
  { titulo: "La Burra UNI", ruta: "/burra/estudiante/", distintivo: "Demostración navegable", boton: "Abrir demo" },
];
const ANCHOS = [[1366, 768], [1280, 720], [390, 844]];
const PAGINAS = ["/"];
const ROLES = ["/comedor/estudiante/", "/comedor/operador/", "/comedor/admin/", "/burra/estudiante/", "/burra/conductor/", "/burra/admin/"];

const resultados = [];
function registrar(caso, ok, detalle = "") {
  resultados.push({ caso, ok, detalle });
  console.log(`${ok ? "PASA " : "FALLA"} [Portal] ${caso}${detalle ? " — " + detalle : ""}`);
}

let navegador;
// Cada caso abre su propio contexto: consola y peticiones externas se cuentan por caso.
async function caso(nombre, fn, { ancho = 1366, alto = 768, sinRed = false, ignorar = null } = {}) {
  const contexto = await navegador.newContext({ viewport: { width: ancho, height: alto }, locale: "es-PE" });
  const consola = [];
  const externas = [];
  if (sinRed) await contexto.route("**/*", (r) => (r.request().url().startsWith(BASE) ? r.continue() : r.abort("internetdisconnected")));
  const pagina = await contexto.newPage();
  pagina.on("console", (m) => {
    if (ignorar && ignorar.test(m.text())) return;
    if (m.type() === "error" || m.type() === "warning") consola.push(`${m.type()}: ${m.text()}`);
  });
  pagina.on("pageerror", (e) => consola.push("pageerror: " + e.message));
  pagina.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:")) externas.push(r.url()); });
  try {
    const det = await fn(pagina, contexto, externas);
    if (consola.length) registrar(nombre, false, "consola: " + consola.join(" | ").slice(0, 300));
    else registrar(nombre, true, typeof det === "string" ? det : "");
  } catch (e) {
    registrar(nombre, false, String(e.message || e).split("\n")[0].slice(0, 300));
  } finally {
    await contexto.close();
  }
}
function exigir(cond, msg) { if (!cond) throw new Error(msg); }
async function ir(pagina, ruta) {
  const r = await pagina.goto(BASE + ruta, { waitUntil: "networkidle" });
  return r;
}
async function sinBasura(pagina) {
  const t = await pagina.locator("body").innerText();
  exigir(!/\bundefined\b|\bNaN\b|\[object Object\]/.test(t), "texto basura en pantalla");
}
async function enPortada(pagina) {
  await pagina.getByRole("heading", { level: 1, name: TITULO }).waitFor({ timeout: 10000 });
  exigir(new URL(pagina.url()).pathname === "/", "no está en / sino en " + pagina.url());
}
async function sinDesborde(pagina) {
  const m = await pagina.evaluate(() => {
    const d = document.documentElement;
    // Elementos visibles que se salen por la derecha del ancho de la ventana.
    const fuera = [...document.querySelectorAll("body *")].filter((e) => {
      const b = e.getBoundingClientRect();
      return b.width > 0 && b.height > 0 && b.right > d.clientWidth + 1 && getComputedStyle(e).position !== "fixed";
    }).slice(0, 3).map((e) => e.tagName + "." + String(e.className).slice(0, 40));
    return { sw: d.scrollWidth, cw: d.clientWidth, fuera };
  });
  exigir(m.sw <= m.cw && m.fuera.length === 0, `desborde horizontal scrollWidth=${m.sw} clientWidth=${m.cw} ${m.fuera.join(", ")}`);
  return `sw=${m.sw}`;
}
async function focoVisible(pagina) {
  return pagina.evaluate(() => {
    const e = document.activeElement;
    const s = getComputedStyle(e);
    const contorno = s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
    const sombra = s.boxShadow && s.boxShadow !== "none";
    return { etiqueta: e.tagName, href: e.getAttribute("href"), texto: (e.innerText || "").trim().slice(0, 40), visible: contorno || sombra };
  });
}

(async () => {
  navegador = await chromium.launch({ channel: CANAL, headless: true });

  // P1 Portada: título, sesión, cuatro tarjetas en orden con sus destinos y distintivos.
  await caso("P1 portada: título, sesión de demostración y dos tarjetas (D2-1) con destino y distintivo", async (p, _c, externas) => {
    await ir(p, "/");
    await enPortada(p);
    await p.getByText("Sesión de demostración · cuenta institucional").waitFor();
    await p.getByText("Andrea Torres", { exact: false }).first().waitFor();
    const tarjetas = await p.locator("main ul > li > a").evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), texto: a.innerText })));
    exigir(tarjetas.length === 2, "tarjetas=" + tarjetas.length);
    TARJETAS.forEach((t, i) => {
      exigir(tarjetas[i].href === t.ruta, `tarjeta ${i + 1} href=${tarjetas[i].href}`);
      for (const x of [t.titulo, t.distintivo, t.boton]) exigir(tarjetas[i].texto.includes(x), `tarjeta ${i + 1} sin «${x}»`);
    });
    for (const n of ["Cómo recorrer las demos", "Abre cualquiera de las dos aplicaciones", "Cambia de rol desde la barra superior", "Reinicia en un clic cuando quieras"]) await p.getByText(n, { exact: true }).first().waitFor();
    exigir((await p.getByText(/INTRALU|Mesa de Partes/).count()) === 0, "la portada aún menciona INTRALU o Mesa de Partes");
    await sinBasura(p);
    exigir(externas.length === 0, "peticiones externas: " + externas.slice(0, 3).join(", "));
    return "2 tarjetas en orden";
  });

  // P2 Cada tarjeta lleva a su destino (navegación con clic) y se vuelve al portal.
  for (const t of TARJETAS) {
    await caso(`P2 tarjeta «${t.titulo}» → ${t.ruta} y regreso al portal`, async (p) => {
      await ir(p, "/");
      await p.locator("main ul > li > a", { hasText: t.titulo }).click();
      await p.waitForURL(BASE + t.ruta);
      if (t.ruta.startsWith("/integracion/")) {
        await p.getByRole("heading", { level: 1, name: t.titulo }).waitFor();
        await p.getByRole("link", { name: "Volver al portal" }).click();
      } else {
        await p.locator("main").first().waitFor();
        await p.getByText(t.ruta.startsWith("/comedor") ? "Almuerzo de hoy" : "San Juan de Lurigancho").first().waitFor({ timeout: 15000 });
        await p.getByRole("link", { name: "Portal", exact: true }).click();
      }
      await enPortada(p);
      await sinBasura(p);
    });
  }

  // P3 (D2-1) Las fichas de integración están ocultas: su dirección lleva a la portada sin error.
  for (const ruta of OCULTAS) {
    await caso(`P3 ${ruta} oculta en Demo2: lleva a la portada`, async (p, _c, externas) => {
      await ir(p, ruta);
      await p.waitForURL(BASE + "/", { timeout: 10000 });
      await enPortada(p);
      await sinBasura(p);
      exigir(externas.length === 0, "peticiones externas: " + externas.slice(0, 3).join(", "));
    });
  }

  await caso("P4 sin red: portada completa (dos tarjetas y «Cómo recorrer las demos»)", async (p) => {
    await ir(p, "/");
    await enPortada(p);
    exigir((await p.locator("main ul > li > a").count()) === 2, "faltan tarjetas");
    await p.getByText("Cómo recorrer las demos", { exact: true }).waitFor();
  }, { sinRed: true });

  // P5 Regreso al portal desde cada rol: enlace «Portal» visible que lleva a /.
  for (const ruta of ROLES) {
    await caso(`P5 regreso al portal desde ${ruta}`, async (p) => {
      await ir(p, ruta);
      const enlace = p.getByRole("link", { name: "Portal", exact: true });
      await enlace.waitFor({ state: "visible", timeout: 15000 });
      exigir((await enlace.getAttribute("href")) === "/", "href=" + (await enlace.getAttribute("href")));
      exigir((await p.getByText("Otras demos", { exact: true }).count()) === 0, "aún dice «Otras demos»");
      await enlace.click();
      await enPortada(p);
    });
  }

  // P6 Ida y vuelta encadenada sin recargar: portal → Comedor → portal → La Burra → portal.
  await caso("P6 ida y vuelta portal → Comedor → portal → La Burra → portal (y atrás)", async (p) => {
    await ir(p, "/");
    await p.locator("main ul > li > a", { hasText: "Comedor UNI" }).click();
    await p.getByText("Almuerzo de hoy").first().waitFor({ timeout: 15000 });
    await p.getByRole("link", { name: "Portal", exact: true }).click();
    await enPortada(p);
    await p.locator("main ul > li > a", { hasText: "La Burra UNI" }).click();
    await p.getByText("San Juan de Lurigancho").first().waitFor({ timeout: 15000 });
    await p.getByRole("link", { name: "Portal", exact: true }).click();
    await enPortada(p);
    await p.goBack();
    await p.getByText("San Juan de Lurigancho").first().waitFor({ timeout: 15000 });
    await sinBasura(p);
  });

  // P7 Tres anchos: sin desborde horizontal; a 1366×768 las cuatro tarjetas entran sin desplazarse;
  // tarjetas de la misma fila con la misma altura y botones alineados; una columna a 390.
  for (const [ancho, alto] of ANCHOS) {
    for (const ruta of PAGINAS) {
      await caso(`P7 ${ancho}×${alto} ${ruta}: sin desborde horizontal ni texto cortado`, async (p, _c, externas) => {
        await ir(p, ruta);
        const d = await sinDesborde(p);
        // Texto cortado: ningún elemento con texto recorta su contenido.
        const cortados = await p.evaluate(() => [...document.querySelectorAll("main *, header *")].filter((e) => {
          const s = getComputedStyle(e);
          return e.childElementCount === 0 && e.innerText && (s.overflow === "hidden" || s.textOverflow === "ellipsis") && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
        }).map((e) => e.innerText.slice(0, 30)));
        exigir(cortados.length === 0, "texto cortado: " + cortados.join(" | "));
        exigir(externas.length === 0, "peticiones externas: " + externas.slice(0, 3).join(", "));
        if (ruta !== "/") return d;
        const t = await p.locator("main ul > li > a").evaluateAll((as) => as.map((a) => {
          const b = a.getBoundingClientRect();
          const bt = a.querySelector("div:last-child > span").getBoundingClientRect();
          return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), alto: Math.round(b.height), btn: Math.round(bt.bottom) };
        }));
        exigir(t.length === 2, "tarjetas=" + t.length);
        if (ancho >= 1280) {
          exigir(t[0].top === t[1].top, "las dos tarjetas no están en la misma fila");
          exigir(t[0].alto === t[1].alto, `alturas distintas ${t.map((x) => x.alto)}`);
          exigir(t[0].btn === t[1].btn, `botones desalineados ${t.map((x) => x.btn)}`);
          if (ancho === 1366) exigir(t[1].bottom <= alto, `a 1366×768 la segunda tarjeta termina en ${t[1].bottom} px`);
        } else {
          exigir(new Set(t.map((x) => x.left)).size === 1, "a 390 no es una columna");
        }
        return `${d} fin 2.ª tarjeta=${t[1].bottom}px alturas=${[...new Set(t.map((x) => x.alto))].join("/")}`;
      }, { ancho, alto });
    }
  }

  // P8 Teclado: Tab recorre las cuatro tarjetas en orden con foco visible y Enter abre la tarjeta.
  await caso("P8 teclado en la portada: Tab recorre las dos tarjetas con foco visible; Enter abre", async (p) => {
    await ir(p, "/");
    const vistos = [];
    for (let i = 0; i < 12 && vistos.length < 2; i++) {
      await p.keyboard.press("Tab");
      const f = await focoVisible(p);
      if (TARJETAS.some((t) => t.ruta === f.href)) {
        exigir(f.visible, `foco no visible en ${f.href}`);
        vistos.push(f.href);
      }
    }
    exigir(JSON.stringify(vistos) === JSON.stringify(TARJETAS.map((t) => t.ruta)), "orden de foco: " + vistos.join(", "));
    // Volver a la primera (Comedor UNI) y abrirla con Enter.
    await p.keyboard.press("Shift+Tab");
    exigir((await focoVisible(p)).href === "/comedor/estudiante/", "Shift+Tab no volvió a Comedor UNI");
    await p.keyboard.press("Enter");
    await p.waitForURL(BASE + "/comedor/estudiante/");
    await p.getByText("Almuerzo de hoy").first().waitFor({ timeout: 15000 });
  });

  // P9 F5 y ?reiniciar=1.
  await caso("P9 F5 en la portada", async (p) => {
    for (const ruta of PAGINAS) {
      await ir(p, ruta);
      await p.reload({ waitUntil: "networkidle" });
      exigir(new URL(p.url()).pathname === ruta, "tras F5 en " + p.url());
      await p.getByRole("heading", { level: 1 }).first().waitFor();
    }
  });
  for (const ruta of ["/", "/comedor/estudiante/", "/burra/estudiante/"]) {
    await caso(`P9 ?reiniciar=1 en ${ruta} (llegando desde el portal) borra lo guardado y queda sin el parámetro`, async (p) => {
      await ir(p, "/");
      if (ruta !== "/") {
        await p.locator("main ul > li > a", { hasText: ruta.startsWith("/comedor") ? "Comedor UNI" : "La Burra UNI" }).click();
        await p.waitForURL(BASE + ruta);
      }
      await p.evaluate(() => localStorage.setItem("uni-prueba-v3", "x"));
      await p.goto(BASE + ruta + "?reiniciar=1");
      await p.waitForURL((u) => !u.search.includes("reiniciar"), { timeout: 15000 });
      await p.waitForLoadState("networkidle");
      exigir(new URL(p.url()).pathname === ruta, "quedó en " + p.url());
      exigir((await p.evaluate(() => localStorage.getItem("uni-prueba-v3"))) === null, "no borró lo guardado");
      if (ruta === "/") await enPortada(p);
      else await p.getByText(ruta.startsWith("/comedor") ? "Almuerzo de hoy" : "San Juan de Lurigancho").first().waitFor({ timeout: 15000 });
    });
  }

  // P10 404 propio.
  await caso("P10 ruta inexistente muestra el 404 propio y vuelve a la portada", async (p) => {
    const r = await ir(p, "/integracion/no-existe/");
    exigir(r.status() === 404, "estado " + r.status());
    await p.getByRole("heading", { name: "Esta página no existe en la demo" }).waitFor();
    await p.getByRole("link", { name: "Volver a la portada" }).click();
    await enPortada(p);
    // El navegador anota el código 404 de la propia página pedida: es lo esperado, no un error de la app.
  }, { ignorar: /status of 404 \(Not Found\)/ });

  await navegador.close();
  const fallas = resultados.filter((r) => !r.ok).length;
  console.log(`\nPORTAL (${CANAL}): ${resultados.length - fallas}/${resultados.length} PASA${fallas ? ` · ${fallas} FALLA` : ""}`);
  if (SALIDA) fs.writeFileSync(SALIDA, JSON.stringify({ canal: CANAL, base: BASE, resultados }, null, 2));
  process.exit(fallas ? 1 : 0);
})().catch(async (e) => {
  console.error("ERROR GENERAL:", e);
  if (navegador) await navegador.close().catch(() => {});
  process.exit(2);
});
