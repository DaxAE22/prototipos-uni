const { chromium } = require("C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright");
const BASE = process.argv[2]; const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const rol = async (p, n) => { await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: n, exact: true }).click(); };
async function falla(p) { await p.getByRole("button", { name: "Reportar falla", exact: true }).click(); await p.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla", exact: true }).click(); }
const leer = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("uni-burra-v2")).state.incidencias.filter((i) => i.estado !== "RESUELTA").length; } catch { return "?"; } });
(async () => {
  const nav = await chromium.launch({ channel: process.env.CANAL || "msedge", headless: true });
  for (const [nombre, otraRuta, pausa] of [["otra en Conductor, reinicia; cambio inmediato", "/burra/conductor/", 0], ["otra en Conductor, reinicia; cambio a 4 s", "/burra/conductor/", 4000], ["otra en Estudiante, reinicia; cambio inmediato", "/burra/estudiante/", 0], ["otra en Transporte, reinicia; cambio inmediato", "/burra/admin/", 0]]) {
    let ok = 0; const det = [];
    for (let i = 0; i < 4; i++) {
      const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-PE" });
      const p = await ctx.newPage(); await p.goto(BASE + "/burra/conductor/?reiniciar=1", { waitUntil: "networkidle" });
      const q = await ctx.newPage(); await q.goto(BASE + otraRuta, { waitUntil: "networkidle" }); await espera(1500);
      await q.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1500 + i * 400);
      await p.bringToFront(); await espera(500);
      await falla(p); await espera(pausa);
      await rol(p, "Estudiante"); await espera(1500);
      const n = await p.locator("[data-aviso-nuevo]").filter({ hasText: "Falla en Unidad 03" }).count();
      const ls = await leer(p);
      if (n > 0) ok++; det.push(`${n}/${ls}`);
      await ctx.close();
    }
    console.log(`${nombre}: ${ok}/4 conservan (notif/abiertasGuardadas ${det.join(" ")})`);
  }
  await nav.close();
})().catch((e) => { console.error(e); process.exit(1); });
