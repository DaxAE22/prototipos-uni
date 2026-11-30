import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Reglas de dependencia entre capas (CONTRATO_COMUN §3).
 * Cada bloque prohíbe importaciones según la carpeta del archivo.
 */

const MODULOS = ["comedor", "burra"];

const importacionesDe = (modulo, capas) => capas.map((capa) => `@/${modulo}/${capa}/**`);

/** Prohíbe que un módulo importe al otro. */
const reglasEntreModulos = MODULOS.map((modulo) => {
  const otro = MODULOS.find((m) => m !== modulo);
  return {
    files: [`src/${modulo}/**/*.{ts,tsx}`],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [`@/${otro}`, `@/${otro}/**`, `**/${otro}/**`],
              message: `«${modulo}» y «${otro}» no se importan entre sí (CONTRATO_COMUN §3.4).`,
            },
          ],
        },
      ],
    },
  };
});

/** dominio/: puro y determinista. */
const reglasDominio = MODULOS.map((modulo) => {
  const otro = MODULOS.find((m) => m !== modulo);
  return {
    files: [`src/${modulo}/dominio/**/*.{ts,tsx}`],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "react", message: "dominio/ no usa React (§3.1)." },
            { name: "react-dom", message: "dominio/ no usa React (§3.1)." },
            { name: "zustand", message: "dominio/ no usa Zustand (§3.1)." },
          ],
          patterns: [
            { group: ["next", "next/**", "zustand/**"], message: "dominio/ no usa Next ni Zustand (§3.1)." },
            { group: ["@/compartido/**"], message: "dominio/ no depende de la UI compartida (§3.1)." },
            {
              group: [...importacionesDe(modulo, ["aplicacion", "datos", "ui"]), "**/aplicacion/**", "**/datos/**", "**/ui/**"],
              message: "dominio/ no importa capas superiores (§3).",
            },
            { group: [`@/${otro}`, `@/${otro}/**`, `**/${otro}/**`], message: "Módulos independientes (§3.4)." },
          ],
        },
      ],
      "no-restricted-globals": [
        "error",
        { name: "window", message: "dominio/ es puro: recibe lo que necesite por parámetro (§3.1)." },
        { name: "document", message: "dominio/ es puro (§3.1)." },
        { name: "localStorage", message: "dominio/ no persiste; eso es de aplicacion/ (§3.1)." },
        { name: "sessionStorage", message: "dominio/ no persiste (§3.1)." },
      ],
      "no-restricted-properties": [
        "error",
        { object: "Date", property: "now", message: "La hora entra como parámetro `ahora` (§3.1)." },
        { object: "Math", property: "random", message: "El azar entra como parámetro (semilla) (§3.1)." },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: "`new Date()` sin argumentos lee la hora real; usa el reloj de demostración (§3.1).",
        },
      ],
    },
  };
});

/** datos/: semilla; solo puede apoyarse en dominio/ (tipos y funciones puras). */
const reglasDatos = MODULOS.map((modulo) => ({
  files: [`src/${modulo}/datos/**/*.{ts,tsx}`],
  rules: {
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        paths: [{ name: "react", message: "datos/ es solo semilla." }, { name: "zustand", message: "datos/ es solo semilla." }],
        patterns: [
          { group: ["next", "next/**", "@/compartido/**"], message: "datos/ es solo semilla." },
          { group: [...importacionesDe(modulo, ["aplicacion", "ui"]), "**/aplicacion/**", "**/ui/**"], message: "datos/ no importa capas superiores (§3)." },
          { group: [`@/${MODULOS.find((m) => m !== modulo)}/**`], message: "Módulos independientes (§3.4)." },
        ],
      },
    ],
    "no-restricted-properties": [
      "error",
      { object: "Date", property: "now", message: "La semilla es determinista." },
      { object: "Math", property: "random", message: "La semilla es determinista." },
    ],
  },
}));

/** aplicacion/: no importa la UI. */
const reglasAplicacion = MODULOS.map((modulo) => ({
  files: [`src/${modulo}/aplicacion/**/*.{ts,tsx}`],
  rules: {
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        patterns: [
          { group: [...importacionesDe(modulo, ["ui"]), "**/ui/**"], message: "aplicacion/ no importa ui/ (§3)." },
          { group: ["@/compartido/ui/**", "@/compartido/componentes/**"], message: "aplicacion/ no usa componentes (§3)." },
          { group: ["next", "next/**"], message: "aplicacion/ no depende de Next." },
          { group: [`@/${MODULOS.find((m) => m !== modulo)}/**`], message: "Módulos independientes (§3.4)." },
        ],
      },
    ],
  },
}));

/** ui/: lee aplicacion/; de dominio/ solo tipos; nunca datos/. */
const reglasUi = MODULOS.map((modulo) => ({
  files: [`src/${modulo}/ui/**/*.{ts,tsx}`],
  rules: {
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: [`@/${modulo}/dominio/**`, "**/dominio/**"],
            allowTypeImports: true,
            message: "ui/ solo importa TIPOS de dominio/; los cálculos y cambios vienen de aplicacion/ (§3.3).",
          },
          { group: [`@/${modulo}/datos/**`, "**/datos/**"], message: "ui/ no lee la semilla; usa aplicacion/ (§3.3)." },
          { group: ["zustand", "zustand/**"], message: "ui/ usa los ganchos/selectores que exporta aplicacion/ (§3.2)." },
          { group: [`@/${MODULOS.find((m) => m !== modulo)}/**`], message: "Módulos independientes (§3.4)." },
        ],
      },
    ],
  },
}));

/** app/: solo compone pantallas y marcos. */
const reglasApp = {
  files: ["src/app/**/*.{ts,tsx}"],
  rules: {
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: MODULOS.flatMap((m) => importacionesDe(m, ["dominio", "aplicacion", "datos"])),
            message: "src/app solo compone pantallas de ui/; sin lógica (§3).",
          },
          { group: ["zustand", "zustand/**"], message: "src/app no maneja estado (§3)." },
        ],
      },
    ],
  },
};

/** compartido/: no conoce los módulos. */
const reglasCompartido = {
  files: ["src/compartido/**/*.{ts,tsx}"],
  rules: {
    "@typescript-eslint/no-restricted-imports": [
      "error",
      {
        patterns: [
          { group: MODULOS.flatMap((m) => [`@/${m}`, `@/${m}/**`]), message: "compartido/ no depende de comedor/ ni burra/." },
        ],
      },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...reglasEntreModulos,
  ...reglasDominio,
  ...reglasDatos,
  ...reglasAplicacion,
  ...reglasUi,
  reglasApp,
  reglasCompartido,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts", "docs/**", "video/**"]),
]);

export default eslintConfig;
