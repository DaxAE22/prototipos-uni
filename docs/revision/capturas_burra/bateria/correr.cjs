// Batería repetible de La Burra UNI (A1-B, A1-B2; reunida en V1).
//
// Un solo comando corre todas las partes, una tras otra, en el navegador pedido:
//
//   node docs/revision/capturas_burra/bateria/correr.cjs <base> [msedge|chrome] [--con-diez-minutos]
//   p. ej.: node docs/revision/capturas_burra/bateria/correr.cjs http://127.0.0.1:4970 chrome
//
// <base> es la dirección donde está servida la copia compilada (`out/`), por ejemplo con
//   node scripts/servir-demo.mjs --puerto 4970 --raiz <copia de out> --sin-navegador
//
// Partes (cada una se puede correr sola con BASE=<base> [CANAL=<canal>]):
//   bateria.cjs todo <canal>   A guion ×3 en 7 tamaños · B fuera de guion · C entorno · D volcado de textos
//   e.cjs                      E: F5 inmediato tras cada acción y reinicio desde otra pestaña (usa CANAL)
//   f.cjs <canal>              F: casos de la auditoría cruzada (datos corruptos, simulaciones, teclado…)
//   t6.cjs <canal> [minutos]   pantalla de indicadores (por defecto 5 min de «Rápido»)
//   o.cjs <canal>              O (O1-B): ventana de la unidad en el mapa, «Próximos paraderos» con barra,
//                              varios horarios, campana de avisos y ruta cancelada en rojo
//   diezmin.cjs                10 minutos reales en «Rápido» (solo con --con-diez-minutos; usa CANAL)
//
// Variables: SALIDA = carpeta de resultados, volcados y capturas (por defecto <tmp>/bateria_burra);
//            PLAYWRIGHT = ruta del paquete playwright si no está instalado en el proyecto.
// Código de salida: 0 si ninguna parte tuvo FALLA.
const { spawnSync } = require("child_process");
const path = require("path");

const base = process.argv[2];
const canal = process.argv[3] || "msedge";
const conDiez = process.argv.includes("--con-diez-minutos");
if (!base) {
  console.log("Uso: node correr.cjs <base> [msedge|chrome] [--con-diez-minutos]");
  process.exit(1);
}
const partes = [
  ["bateria.cjs", ["todo", canal]],
  ["e.cjs", []],
  ["f.cjs", [canal]],
  ["t6.cjs", [canal]],
  ["o.cjs", [canal]],
];
if (conDiez) partes.push(["diezmin.cjs", []]);

let fallas = 0;
for (const [archivo, args] of partes) {
  console.log(`\n===== ${archivo} (${canal}) =====`);
  const r = spawnSync(process.execPath, [path.join(__dirname, archivo), ...args], {
    env: { ...process.env, BASE: base, CANAL: canal },
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  process.stdout.write(r.stdout || "");
  process.stderr.write(r.stderr || "");
  const n = ((r.stdout || "").match(/^(FALLA|RESULTADO FALLA)/gm) || []).length;
  if (n || r.status !== 0) fallas += n || 1;
}
console.log(`\nLA BURRA (${canal}): ${fallas ? `${fallas} FALLA` : "todo PASA"}`);
process.exit(fallas ? 1 : 0);
