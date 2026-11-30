// Punto de riesgo: ¿se pierde la falla reportada al cambiar de rol? Una pestaña y dos pestañas. Headless.
const PW = process.env.PLAYWRIGHT || "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright";
const { chromium } = require(PW);
const BASE = process.argv[2] || "http://127.0.0.1:4973";
const CANAL = process.env.CANAL || "msedge";
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const rol = async (p, n) => { await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: n, exact: true }).click(); };
async function falla(p) {
  await p.getByRole("button", { name: "Reportar falla", exact: true }).click();
  await p.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click();
}
async function abierta(p, destino) {
  if (destino === "Estudiante") {
    await p.getByRole("tab", { name: /Avisos/ }).waitFor({ timeout: 5000 });
    await espera(700);
    return (await p.locator("[data-aviso-nuevo]").filter({ hasText: "Falla en Unidad 03" }).count()) > 0 || (await p.getByText("Averiada").count()) > 0;
  }
  await p.getByRole("heading", { name: "Centro de control" }).first().waitFor({ timeout: 5000 });
  await espera(700);
  return (await p.getByText("Averiada").count()) > 0;
}
(async () => {
  const nav = await chromium.launch({ channel: CANAL, headless: true });
  const res = [];
  // A) Una sola pestaña: falla y cambio de rol inmediato (sin espera), 6 veces por destino, y F5 inmediato.
  for (const destino of ["Estudiante", "Transporte"]) {
    let ok = 0;
    for (let i = 0; i < 6; i++) {
      const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-PE" });
      const p = await ctx.newPage();
      await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
      await espera(1000 + i * 700);
      await rol(p, "Conductor");
      await falla(p);
      await rol(p, destino);
      if (await abierta(p, destino)) ok++;
      // Y de vuelta a Conductor y otra vez: sigue averiada.
      await ctx.close();
    }
    res.push(`una pestaña → ${destino} inmediato: ${ok}/6 conservan la falla`);
  }
  {
    let ok = 0;
    for (let i = 0; i < 4; i++) {
      const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-PE" });
      const p = await ctx.newPage();
      await p.goto(BASE + "/burra/conductor/?reiniciar=1", { waitUntil: "networkidle" });
      await espera(1500);
      await falla(p);
      await p.reload({ waitUntil: "networkidle" });
      await espera(800);
      if (await p.getByText("Averiada").count()) ok++;
      await ctx.close();
    }
    res.push(`una pestaña, F5 inmediato tras la falla: ${ok}/4`);
  }
  // B) Dos pestañas (la 2 en Estudiante de La Burra corriendo). Pestaña 1 reporta y cambia de rol: inmediato y tras 4 s, y luego 15 s después vuelve a cambiar.
  for (const pausa of [0, 4000]) {
    let ok = 0, okTarde = 0;
    for (let i = 0; i < 4; i++) {
      const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-PE" });
      const p = await ctx.newPage();
      await p.goto(BASE + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" });
      const q = await ctx.newPage();
      await q.goto(BASE + "/burra/estudiante/", { waitUntil: "networkidle" });
      await p.bringToFront();
      await espera(1500 + i * 500);
      await rol(p, "Conductor");
      await falla(p);
      await espera(pausa);
      await rol(p, "Estudiante");
      if (await abierta(p, "Estudiante")) ok++;
      await espera(8000);
      await rol(p, "Transporte");
      if (await abierta(p, "Transporte")) okTarde++;
      await ctx.close();
    }
    res.push(`dos pestañas, cambio tras ${pausa} ms: ${ok}/4 conservan; 8 s después en Transporte: ${okTarde}/4`);
  }
  await nav.close();
  console.log(res.join("\n"));
})().catch((e) => { console.error(e); process.exit(1); });
