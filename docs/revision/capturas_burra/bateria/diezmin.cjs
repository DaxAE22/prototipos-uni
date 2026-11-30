// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
const { abrir, espera } = require("./pw.cjs");
(async () => {
  const { navegador, pagina, registro } = await abrir({});
  await pagina.goto(""+(process.env.BASE||"http://localhost:4867")+"/burra/estudiante/?reiniciar=1"); await espera(2000);
  await pagina.getByRole("button", { name: "Rápido" }).first().click();
  const t0 = Date.now(); let malos = 0, muestras = 0;
  while (Date.now() - t0 < 600000) {
    await espera(30000); muestras++;
    const r = await pagina.evaluate(() => { const s = JSON.parse(localStorage.getItem("uni-burra-v2")).state; const t = document.body.innerText;
      return { ok: Number.isFinite(s.reloj) && s.buses.every(b => Number.isFinite(b.avance) && b.avance >= 0) && !/\b(NaN|undefined|null)\b/.test(t), reloj: s.reloj, eta: document.querySelector('[data-testid="eta-principal"]')?.innerText }; });
    if (!r.ok) malos++;
    console.log(Math.round((Date.now()-t0)/1000)+"s", JSON.stringify(r));
  }
  await pagina.getByRole("tab", { name: /Avisos/ }).click(); await espera(300);
  await pagina.getByRole("tab", { name: /Mapa/ }).click(); await espera(1000);
  console.log("RESULTADO", malos === 0 && registro.length === 0 ? "PASA" : "FALLA", { muestras, malos, registro });
  await navegador.close();
})();
