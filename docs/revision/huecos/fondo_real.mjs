// H14: pestaña de La Burra en segundo plano N segundos (otra pestaña al frente) y regreso.
// Uso: node fondo_real.mjs <base> [segundos=120] [--con-ventana]
// Por defecto: Edge SIN ventana (headless). Con --con-ventana: una sola ventana 1280x720 en la pantalla
// SECUNDARIA (x=-1900), sin maximizar y sin robar el foco. Siempre se cierra (finally + tiempo máximo),
// matando todos los procesos cuyo perfil temporal es el de esta prueba.
// CDP en crudo (sin Playwright), porque Playwright fuerza document.visibilityState = "visible".
import { spawn, execSync } from "node:child_process";
import os from "node:os"; import path from "node:path"; import fs from "node:fs";

const args = process.argv.slice(2);
const CON_VENTANA = args.includes("--con-ventana");
const [B, segTxt] = args.filter((a) => !a.startsWith("--"));
const SEG = Number(segTxt || 120);
const PUERTO = 4975;
const EDGE = process.env.EDGE || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "edge_h14_"));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const banderas = [`--remote-debugging-port=${PUERTO}`, `--user-data-dir=${perfil}`, "--no-first-run", "--no-default-browser-check"];
if (CON_VENTANA) banderas.push("--window-position=-1900,80", "--window-size=1280,720");
else banderas.push("--headless=new", "--window-size=1366,768");
const edge = spawn(EDGE, [...banderas, "about:blank"], { stdio: "ignore" });

function cerrarTodo() {
  try { process.kill(edge.pid); } catch {}
  // Edge reparte el trabajo en varios procesos: se cierran todos los que usan este perfil temporal.
  try {
    execSync(`powershell -NoProfile -Command "Get-CimInstance Win32_Process -Filter \\"Name='msedge.exe'\\" | Where-Object { $_.CommandLine -like '*${path.basename(perfil)}*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"`, { stdio: "ignore" });
  } catch {}
}
const tope = setTimeout(() => { console.log("RESULTADO FALLA (tiempo máximo)"); cerrarTodo(); process.exit(1); }, (SEG + 60) * 1000);

let ok = false;
try {
  await espera(4000);
  const lista = await (await fetch(`http://127.0.0.1:${PUERTO}/json/list`)).json();
  const pag = lista.find((t) => t.type === "page");
  const ws = new WebSocket(pag.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r));
  let id = 0; const pend = new Map(); const errores = [];
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") errores.push(m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errores.push(m.params.args.map((a) => a.value).join(" "));
  });
  const cdp = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (expr) => (await cdp("Runtime.evaluate", { expression: expr, returnByValue: true })).result?.result?.value;
  const estado = `(() => { const s = JSON.parse(localStorage.getItem("uni-burra-v2") || "null"); return { reloj: s && s.state.reloj, vis: document.visibilityState, eta: document.querySelector('[data-testid="eta-principal"]')?.innerText, basura: /\\b(undefined|NaN|null)\\b/.test(document.body.innerText) }; })()`;

  await cdp("Runtime.enable");
  await cdp("Page.navigate", { url: B + "/burra/estudiante/?reiniciar=1" });
  await espera(6000);
  const inicio = await ev(estado);
  const nueva = await (await fetch(`http://127.0.0.1:${PUERTO}/json/new?${encodeURIComponent(B + "/")}`, { method: "PUT" })).json();
  await espera(2000);
  const durante = await ev(estado);
  await espera(SEG * 1000);
  const alFinal = await ev(estado);
  await fetch(`http://127.0.0.1:${PUERTO}/json/close/${nueva.id}`);
  await fetch(`http://127.0.0.1:${PUERTO}/json/activate/${pag.id}`);
  await espera(4000);
  const tras = await ev(estado);
  ok = inicio.vis === "visible" && durante.vis === "hidden" && tras.vis === "visible" && !tras.basura && errores.length === 0 && tras.reloj > inicio.reloj;
  console.log(JSON.stringify({ modo: CON_VENTANA ? "ventana secundaria" : "headless", inicio, durante, alFinal, tras, errores }));
  console.log(ok ? "RESULTADO PASA" : durante.vis !== "hidden" ? "RESULTADO NO VERIFICADO (la pestaña no llegó a ocultarse en este modo)" : "RESULTADO FALLA");
  ws.close();
} finally {
  clearTimeout(tope);
  cerrarTodo();
  process.exitCode = ok ? 0 : 1;
}
