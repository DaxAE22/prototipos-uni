// Arrastre del mapa de La Burra empezando sobre un marcador (V1, sin ventana).
//
//   node docs/revision/huecos/arrastre_marcador.cjs <base> [msedge|chrome]
//
// Estudiante: arrastra desde un paradero no elegido; el mapa debe moverse y el paradero elegido no cambia.
// Transporte: arrastra desde el marcador de la Unidad 03; el mapa se mueve y no se abre ningún diálogo.
// Sin errores de consola. Imprime RESULTADO PASA o RESULTADO REVISAR (código 1).
const { chromium } = (() => {
  for (const p of [process.env.PLAYWRIGHT, "playwright", "C:/Users/cesar/AppData/Local/npm-cache/_npx/e41f203b7505f1fb/node_modules/playwright"]) {
    if (!p) continue;
    try { return require(p); } catch { /* siguiente */ }
  }
  throw new Error("No se encuentra playwright: define PLAYWRIGHT con la ruta del paquete");
})();
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const B = process.argv[2]; const nav = await chromium.launch({ channel: process.argv[3] || "msedge" });
  const p = await (await nav.newContext({ viewport: { width: 1366, height: 768 }, locale: "es-PE" })).newPage();
  const err = []; p.on("console", m => { if (m.type()==="error") err.push(m.text()); }); p.on("pageerror", e => err.push(e.message));
  const res = [];
  const centro = (sel) => p.locator(sel).first().evaluate(e => { const b = e.getBoundingClientRect(); return [b.x + b.width/2, b.y + b.height/2]; });
  const arrastrar = async ([x, y]) => { await p.mouse.move(x, y); await p.mouse.down(); for (let i=1;i<=10;i++) await p.mouse.move(x + 15*i, y + 8*i); await p.mouse.up(); await espera(800); };
  // Estudiante: arrastre empezando sobre un paradero NO elegido y sobre el bus.
  await p.goto(B + "/burra/estudiante/?reiniciar=1", { waitUntil: "networkidle" }); await espera(2000);
  await p.getByRole("button", { name: "Pausar", exact: true }).click();
  const par0 = await p.getByLabel("Elegir paradero").first().evaluate(e => e.value || e.innerText).catch(()=>"?");
  const scroll0 = await p.evaluate(() => scrollY);
  const pane = ".leaflet-map-pane";
  const t0 = await p.locator(pane).first().evaluate(e => getComputedStyle(e).transform);
  const caja = await p.locator(".leaflet-container").first().boundingBox();
  const dentro = async (loc) => { const b = await loc.boundingBox(); if (!b) return null; const c = [b.x + b.width/2, b.y + b.height/2]; return c[0] > caja.x + 10 && c[0] < caja.x + caja.width - 60 && c[1] > caja.y + 10 && c[1] < caja.y + caja.height - 60 ? c : null; };
  const pars = p.locator(".burra-marcador-paradero"); let punto = null;
  for (let i = 0; i < await pars.count(); i++) { const t = await pars.nth(i).getAttribute("aria-label"); if (/Los Postes/.test(t)) continue; const c = await dentro(pars.nth(i)); if (c) { punto = c; res.push("arrastre desde paradero " + t); break; } }
  if (punto) await arrastrar(punto); else res.push("sin paradero visible");
  const t1 = await p.locator(pane).first().evaluate(e => getComputedStyle(e).transform);
  const par1 = await p.getByLabel("Elegir paradero").first().evaluate(e => e.value || e.innerText).catch(()=>"?");
  res.push(`estudiante: mapa movido=${t0 !== t1} paradero ${par0.split("\n")[0]} → ${par1.split("\n")[0]} scroll ${scroll0}→${await p.evaluate(() => scrollY)}`);
  const okE = t0 !== t1 && par0 === par1;
  // Transporte: arrastre empezando sobre el marcador de la Unidad 03.
  await p.getByRole("navigation", { name: "Cambiar de rol" }).first().getByRole("link", { name: "Transporte", exact: true }).click();
  await p.waitForLoadState("networkidle"); await espera(1500);
  const det0 = await p.locator("main").innerText();
  const a0 = await p.locator(pane).first().evaluate(e => getComputedStyle(e).transform);
  const u3 = p.locator(".burra-marcador-bus[aria-label*='Unidad 03']").first();
  const b3 = await u3.boundingBox(); await arrastrar([b3.x + b3.width/2, b3.y + b3.height/2]);
  const a1 = await p.locator(pane).first().evaluate(e => getComputedStyle(e).transform);
  const det1 = await p.locator("main").innerText();
  const dialogo = await p.getByRole("dialog").count();
  const pressed = await u3.getAttribute("aria-pressed");
  res.push(`transporte: mapa movido=${a0 !== a1} diálogo=${dialogo} aria-pressed U03=${pressed} texto cambió=${det0 !== det1}`);
  // Clic normal sí selecciona (control)
  await u3.click(); await espera(600);
  res.push(`clic U03: aria-pressed=${await u3.getAttribute("aria-pressed")}`);
  const okT = a0 !== a1 && dialogo === 0;
  console.log(res.join("\n")); console.log("errores:", err.length ? err : "ninguno");
  const ok = okE && okT && !err.length; console.log(ok ? "RESULTADO PASA" : "RESULTADO REVISAR"); process.exitCode = ok ? 0 : 1;
  await nav.close();
})();
