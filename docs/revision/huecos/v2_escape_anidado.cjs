const { chromium } = require("C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright");
const BASE = process.argv[2];
(async () => {
  const out = [];
  for (const canal of ["chrome", "msedge"]) {
    const nav = await chromium.launch({ channel: canal, headless: true });
    for (const [w, h, esc] of [[1280, 720, 1.5], [1366, 768, 1]]) {
      let cerroAmbas = 0, focoMal = 0; const n = 10;
      const ctx = await nav.newContext({ viewport: { width: Math.round(w / esc), height: Math.round(h / esc) }, deviceScaleFactor: esc, locale: "es-PE" });
      const p = await ctx.newPage();
      for (let i = 0; i < n; i++) {
        await p.goto(BASE + "/comedor/admin/cupos/?reiniciar=1", { waitUntil: "networkidle" });
        await p.getByText("Servicios, turnos y cupos").first().waitFor();
        await p.getByRole("button", { name: /^editar almuerzo de hoy$/i }).focus();
        await p.keyboard.press("Enter");
        const d = p.getByRole("dialog", { name: /^editar almuerzo de hoy$/i });
        await d.waitFor(); await p.waitForTimeout(300);
        for (let k = 0; k < 45; k++) await p.keyboard.press("Tab");
        await p.keyboard.press("Shift+Tab");
        await d.getByRole("button", { name: /editar turno/i }).nth(1).focus();
        await p.keyboard.press("Enter");
        await p.getByRole("dialog", { name: "Editar turno" }).waitFor();
        await p.keyboard.press("Escape");
        await p.getByRole("dialog", { name: "Editar turno" }).waitFor({ state: "hidden" });
        await p.waitForTimeout(250);
        if (!(await d.isVisible())) cerroAmbas++;
        else if ((await p.evaluate(() => document.activeElement?.getAttribute("data-editar-turno"))) == null) focoMal++;
      }
      out.push(`${canal} ${w}x${h}@${esc}: Escape cerró ambas ${cerroAmbas}/${n}, foco mal ${focoMal}/${n}`);
      await ctx.close();
    }
    await nav.close();
  }
  console.log(out.join("\n"));
})().catch((e) => { console.error(e); process.exit(1); });
