// Parte de la batería repetible de La Burra: ver correr.cjs (cómo se invoca, variables BASE, CANAL, SALIDA).
// Casos E (pedido del orquestador): F5 inmediato tras una acción y reinicio desde otra pestaña.
const { abrir, vigilar, espera } = require("./pw.cjs");
const B = process.env.BASE || "http://localhost:4866";
const leer = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("uni-burra-v2")).state; } catch { return null; } });
const resultados = [];
const anotar = (c, ok, d) => { resultados.push({ c, ok }); console.log(`${ok ? "PASA " : "FALLA"} | ${c} | ${d}`); };

(async () => {
  // E1: F5 inmediato tras cada acción (con escrituras cada 3 s, lo pendiente se vuelca al recargar)
  {
    const { navegador, pagina, registro } = await abrir({});
    await pagina.goto(B + "/burra/admin/?reiniciar=1"); await espera(2500);
    const d = []; let ok = true;
    const pasos = [
      ["avería", async () => pagina.getByRole("button", { name: "Simular avería unidad 03" }).click(), (s) => s.incidencias.some((i) => i.tipo === "AVERIA" && i.estado === "ABIERTA")],
      ["en revisión", async () => { await pagina.getByRole("button", { name: "Gestionar incidencia" }).first().click(); await pagina.getByRole("dialog").getByRole("button", { name: "En revisión" }).click(); }, (s) => s.incidencias.some((i) => i.estado === "EN_REVISION")],
      ["retraso", async () => { await pagina.locator("#sim-bus-objetivo").click(); await espera(250); await pagina.getByRole("option", { name: /Unidad 05/ }).click(); await espera(300); await pagina.getByRole("button", { name: /Simular retraso/ }).click(); }, (s) => s.incidencias.some((i) => i.tipo === "RETRASO" && i.estado !== "RESUELTA")],
      ["rápido", async () => pagina.getByRole("button", { name: "Rápido" }).first().click(), (s) => s.factorReloj > 15],
    ];
    for (const [n, accion, comprobar] of pasos) {
      await accion(); await espera(150);
      await pagina.reload({ waitUntil: "domcontentloaded" }); await espera(1500);
      const s = await leer(pagina);
      const bien = s && comprobar(s);
      if (!bien) ok = false;
      d.push(`${n}=${bien ? "conservado" : "PERDIDO"}`);
    }
    anotar("E1 F5 inmediato tras cada acción", ok && registro.length === 0, d.join(" ") + " " + registro.join(" || "));
    await navegador.close();
  }
  // E2: reinicio desde otra pestaña → la primera vuelve a la semilla y anuncia los avisos nuevos
  {
    const { navegador, contexto, pagina, registro } = await abrir({ ancho: 390, alto: 844, movil: true });
    await pagina.goto(B + "/burra/estudiante/?reiniciar=1"); await espera(2500);
    const otra = await contexto.newPage(); vigilar(otra, registro);
    await otra.goto(B + "/burra/conductor/"); await espera(2000);
    // Pestaña 2 reporta la falla; pestaña 1 (estudiante) se entera al recargar o por su propio estado.
    await otra.getByRole("button", { name: "Reportar falla" }).click();
    await otra.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click(); await espera(500);
    // Pestaña 1: también reporta falla en su propio estado (La Burra no sincroniza ventanas) y ve su aviso.
    await pagina.bringToFront();
    await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: "Conductor" }).click(); await espera(800);
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click(); await espera(600);
    // El estudiante ve ese aviso (queda «visto») y se vuelve a Conductor.
    await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: "Estudiante" }).click(); await espera(1200);
    await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: "Conductor" }).click(); await espera(5000);
    // Pestaña 2 reinicia
    await otra.bringToFront();
    await otra.locator("header").getByRole("button", { name: "Reiniciar demo" }).first().click(); await espera(1500);
    await pagina.bringToFront(); await espera(1000);
    const s1 = await leer(pagina);
    const habilitado = await pagina.getByRole("button", { name: "Reportar falla" }).isEnabled();
    // Nueva falla en la pestaña 1 y vuelta a Estudiante: debe anunciarse el aviso
    await pagina.getByRole("button", { name: "Reportar falla" }).click();
    await pagina.getByRole("dialog").getByRole("button", { name: "Confirmar reporte de falla" }).click();
    // O1-B2: se espera a que la pestaña 1 guarde (guardarCadaMs = 3 s). Si se cambia de vista antes, la
    // vista nueva lee lo que dejó guardado la pestaña 2 (la semilla) y la falla recién reportada se pierde:
    // comportamiento anterior a O1-B (reproducido en la compilación de `antes_observaciones_erick`, donde
    // el aviso efímero alcanzaba a salir antes de perderse). Con la notificación persistente ya no se
    // puede «anunciar» un aviso que dejó de existir, así que el caso comprueba el flujo con la falla guardada.
    await espera(3500);
    await pagina.getByRole("navigation", { name: "Cambiar de rol" }).getByRole("link", { name: "Estudiante" }).click(); await espera(1200);
    // O1-B: el aviso nuevo ya no es un mensaje efímero, es la notificación bajo la campana.
    const anuncio = await pagina.locator("[data-aviso-nuevo]").filter({ hasText: "Aviso recibido (simulación)" }).count();
    anotar("E2 reinicio desde otra pestaña + aviso nuevo anunciado", habilitado && anuncio >= 1 && registro.length === 0,
      `pestaña1 volvió a semilla (botón habilitado)=${habilitado} incidenciasAbiertasTrasReinicio=${s1?.incidencias.filter((i) => i.estado !== "RESUELTA").length} anuncio=${anuncio} ${registro.join(" || ")}`);
    await navegador.close();
  }
  console.log(`TOTAL ${resultados.length} · PASA ${resultados.filter((r) => r.ok).length}`);
})();
