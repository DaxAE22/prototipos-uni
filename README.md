# Prototipos UNI — Comedor UNI y La Burra UNI

Prototipos de demostración, solo de pantalla (sin servidor ni base de datos), con datos simulados. No oficiales.
Especificaciones en `docs/` (empezar por `docs/CONTRATO_COMUN.md`; diseño en `docs/DISENO.md`).

## Requisitos

- Node 24 y npm.

## Comandos

| Acción | Comando |
|---|---|
| Instalar | `npm install` |
| Desarrollo (http://localhost:3000) | `npm run dev` |
| Revisar reglas (incluye dependencias entre capas) | `npm run lint` |
| Pruebas (una sola pasada) | `npm run test` |
| Compilar a `out/` | `npm run build` |
| Servir la copia compilada (http://localhost:3000) | `npm run servir` |

`npm run build` ejecuta después `scripts/corregir-export-windows.mjs` (`postbuild`): corrige un fallo de Next 16 al compilar en Windows (archivos de precarga en carpetas anidadas). En Linux no tiene nada que hacer.

## Copia local para la presentación (un clic)

1. Compilar: `npm run build` (deja la carpeta `out/`).
2. Doble clic en **`iniciar_demo.bat`** (raíz del proyecto). Sirve `out/` en **http://127.0.0.1:4723/** con `scripts/servir-demo.mjs` (solo Node: sin dependencias, sin internet, sin buscar actualizaciones) y abre el navegador cuando el servidor ya responde.
3. No cerrar la ventana negra durante la presentación; para terminar, cerrarla (o Ctrl+C).

- Solo escucha en este equipo (127.0.0.1): no pide permiso al cortafuegos. Funciona desde cualquier carpeta, también con espacios en la ruta.
- Si la demo ya estaba abierta (otra ventana sirve el 4723), abre el navegador sobre esa demo y se cierra. Si el 4723 lo usa otro programa, lo dice y espera una tecla. Nunca cambia de puerto.
- Si falta `out/` o Node.js, lo dice con el paso a seguir.
- `iniciar_demo.bat --sin-navegador` sirve sin abrir el navegador; `--puerto N` usa otro puerto (para pruebas).
- Reinicio de emergencia: añadir `?reiniciar=1` a cualquier dirección (p. ej. `http://127.0.0.1:4723/?reiniciar=1`) borra lo guardado de las dos demos y deja la semilla.
- Las pantallas que aparecen en la navegación se eligen en `src/compartido/rutasVisibles.ts` (ver `docs/DISENO.md` §10).

La carpeta `out/` funciona con cualquier servidor de archivos estáticos y sin internet (salvo las teselas del mapa). Abrir `index.html` con doble clic **no** sirve: hace falta un servidor (`npm run servir`).

## Rutas

- `/` portada · `/comedor/estudiante/` · `/comedor/operador/` · `/comedor/admin/` (`cupos/`, `espera/`, `analitica/`)
- `/burra/estudiante/` · `/burra/conductor/` · `/burra/admin/` (`indicadores/`)
- Las rutas entre paréntesis están **ocultas** por ahora (sin enlace; por dirección llevan a la pantalla principal del rol). Se activan en `src/compartido/rutasVisibles.ts`.
- Cualquier ruta inexistente muestra la página 404 propia; un error inesperado muestra la pantalla de recuperación con «Reiniciar demo».

## Estructura

```
src/
  app/          rutas y layouts: solo componen pantallas y marcos
  compartido/   tema (paleta.css = todos los colores; fuentes/ = Barlow Semi Condensed y Source Sans 3), ui/ (shadcn), componentes/, estado/, utilidades/
  comedor/      dominio/ · aplicacion/ · datos/ · ui/ (pantallas/)
  burra/        dominio/ · aplicacion/ · datos/ · ui/ (pantallas/)
scripts/        utilidades de compilación
docs/           especificaciones y fuentes (no se compilan)
```

## Notas

- `npx tsc --noEmit` por sí solo falla con `LayoutProps` hasta que `next build` (o `npx next typegen`) genera los tipos de rutas.
- `AGENTS.md` de esta carpeta lo escribe Next.js (`next dev` lo vuelve a crear); no es el `AGENTS.md` del Data Lake.
- Si se añaden componentes con `npx shadcn add`, revisar después: shadcn reescribe la importación de `cn` como `from "cn"` e instala los paquetes `cn` y `next-themes`. Corregir con
  `sed -i 's#from "cn"#from "@/compartido/utilidades/cn"#' src/compartido/ui/*.tsx` y `npm uninstall cn next-themes`.
