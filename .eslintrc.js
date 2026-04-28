/* Desactiva SOLO en este archivo la regla que prohíbe require()
   porque aquí usamos module.exports (CommonJS) y require implícito. */
/* eslint-disable @typescript-eslint/no-var-requires */

module.exports = {
  // Parser que entiende TypeScript y expone el AST a ESLint.
  parser: '@typescript-eslint/parser',

  parserOptions: {
    // Para reglas que necesitan el proyecto (tipos, tsconfig paths, etc.).
    project: 'tsconfig.json',
    // Asegura que las rutas del tsconfig se resuelvan desde esta carpeta.
    tsconfigRootDir: __dirname,
    // Módulos ES (import/export).
    sourceType: 'module',
    // Versión de sintaxis que aceptará el parser (no cambia el runtime).
    ecmaVersion: 2021,
  },

  // Indica a ESLint que esta es la raíz (no heredará de carpetas superiores).
  root: true,

  // Entornos habilitados: define globals y APIs disponibles.
  env: {
    node: true,    // globals de Node.js
    es2021: true,  // globals y sintaxis ES2021
    jest: true,    // globals de testing (describe, it, expect)
  },

  // Marca como error los comentarios eslint-disable no usados (higiene de código).
  reportUnusedDisableDirectives: true,

  // Conjuntos de reglas base que se activan "de fábrica".
  // OJO: 'nestjs' es opcional (requiere eslint-config-nestjs).
  extends: [
    'eslint:recommended', // Reglas base de JS, complementan las de TS
    'plugin:@typescript-eslint/recommended', // buenas prácticas TS
    // 'nestjs', // <- si instalas eslint-config-nestjs, habilita checks extra
    'plugin:prettier/recommended',           // integra Prettier con ESLint:
    // - desactiva reglas que chocan
    // - reporta formato como errores
  ],

  // Plugins adicionales (aportan reglas nuevas).
  plugins: [
    '@typescript-eslint',    // reglas específicas para TS
    'simple-import-sort',    // orden automático de imports/exports
    'unused-imports',        // elimina/avisa imports no usados
  ],

  // Configuración simplificada - solo para ordenamiento de imports
  settings: {},

  // Archivos/carpetas que ESLint no analizará.
  ignorePatterns: [
    'node_modules/',   // dependencias
    'dist/',           // build TS
    'build/',          // otros builds
    'coverage/',       // reportes de tests
    '.eslintrc.js',    // evita autoreferenciarse
    'jest.config.*',   // configs varias
    'webpack.*',
    '**/*.js',         // si el repo es 100% TS, ignora JS compilado
  ],

  // Reglas específicas activadas/ajustadas.
  rules: {
    /* --- Reglas TypeScript / buenas prácticas --- */

    // Prefiere "T[]" frente a "Array<T>" por consistencia/lectura.
    '@typescript-eslint/array-type': ['error', { default: 'array-simple' }],

    // Usa "import type { X }" para tipos; evita cargar código en runtime.
    '@typescript-eslint/consistent-type-imports': [
      'error',
      { prefer: 'type-imports', fixStyle: 'inline-type-imports' },
    ],

    // Homogeneiza a "interface" en vez de mezclar "type" para objetos.
    '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],

    // Variables/parámetros sin usar: advierte; ignora los que empiezan por "_".
    '@typescript-eslint/no-unused-vars': [
      'warn',
      { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true },
    ],

    // Prohíbe promesas “flotantes” (sin await/.then) que generan efectos perdidos.
    '@typescript-eslint/no-floating-promises': 'error',

    // Desactivada porque el proyecto no usa strictNullChecks
    '@typescript-eslint/prefer-nullish-coalescing': 'off',

    // Prefiere el encadenado opcional "?."
    '@typescript-eslint/prefer-optional-chain': 'error',

    // Permite tipos inferibles si mejora la claridad (desactivamos la prohibición).
    '@typescript-eslint/no-inferrable-types': 'off',

    // Evita declarar un identificador que “sombras” otro en un scope superior.
    '@typescript-eslint/no-shadow': 'error',

    // Evita usar Promises donde se espera valor sync (p.ej. en condiciones, map).
    '@typescript-eslint/no-misused-promises': 'error',

    // Marca “as Tipo” innecesarios (casts redundantes).
    '@typescript-eslint/no-unnecessary-type-assertion': 'warn',

    // Fuerza un orden consistente de propiedades/métodos en clases.
    '@typescript-eslint/member-ordering': 'error',

    // Solo exige private/protected cuando aplica; public es redundante por defecto.
    '@typescript-eslint/explicit-member-accessibility': [
      'warn',
      {
        accessibility: 'no-public', // Solo exige private/protected cuando aplica
        overrides: {
          constructors: 'no-public' // Los constructores también públicos por defecto
        }
      },
    ],

    /* --- Organización de imports/exports --- */

    // Ordena automáticamente imports (grupos: node, terceros, internos, relativos).
    'simple-import-sort/imports': 'error',

    // Ordena automáticamente exports.
    'simple-import-sort/exports': 'error',

    // Error si hay imports nunca usados (y permite autofix para eliminarlos).
    'unused-imports/no-unused-imports': 'error',

    // No permitas importar el mismo módulo dos veces.
    'no-duplicate-imports': 'error',

    /* --- Código limpio / seguridad --- */

    // Desaconseja console.log; permite console.warn/error/info (útil en Nest Logger).
    'no-console': ['warn', { allow: ['warn', 'error', 'info'] }],

    // Exige ===/!== para evitar coerciones extrañas con ==/!=.
    eqeqeq: ['error', 'always'],

    // Obliga a usar llaves en todas las estructuras de control (evita bugs por líneas sueltas).
    curly: ['error', 'all'],

    // Si una variable no cambia, debe ser const (inmutabilidad).
    'prefer-const': 'error',

    // Prohíbe var (usa let/const).
    'no-var': 'error',

    // Doble protección contra imports duplicados (nativa de ESLint).
    // 'no-duplicate-imports': 'off', // Ya está activado arriba

    // Desactiva la versión base de no-shadow a favor de la de TS.
    'no-shadow': 'off',

    // Permite @ts-ignore solo si traes una descripción (documenta el porqué).
    '@typescript-eslint/ban-ts-comment': [
      'warn',
      { 'ts-ignore': 'allow-with-description' },
    ],

    /* --- Compatibilidad con tu config original --- */

    // Exige anotar tipo de retorno en TODAS las funciones.
    '@typescript-eslint/explicit-function-return-type': [
      'warn',
      {
        allowExpressions: true,
        allowTypedFunctionExpressions: true,
        allowHigherOrderFunctions: true,
      },
    ],

    // No exige tipos explícitos en fronteras de módulo (más flexible en Nest).
    '@typescript-eslint/explicit-module-boundary-types': 'off',

    // Permite any (útil en bordes externos/3rd party); controlar su uso por revisión.
    '@typescript-eslint/no-explicit-any': 'off',
  },

  // Reglas que solo aplican a ciertos archivos/patrones.
  overrides: [
    // Tests (Jest): relaja algunas restricciones para comodidad en pruebas.
    {
      files: ['**/*.spec.ts', '**/*.test.ts'],
      rules: {
        '@typescript-eslint/no-floating-promises': 'off', // allow fire-and-forget en tests
        '@typescript-eslint/explicit-function-return-type': 'off', // reduce ruido en helpers de tests
        '@typescript-eslint/no-unused-vars': 'off', // permite fixtures/harness parciales
        'no-console': 'off',                              // permitir logs en pruebas
      },
    },
    // Scripts de tooling/migraciones: permite console y require (suelen ser node puro).
    {
      files: ['scripts/**/*.{ts,js}', 'migrations/**/*.{ts,js}'],
      rules: {
        'no-console': 'off',                      // logs necesarios en scripts
        '@typescript-eslint/no-var-requires': 'off', // permitir require()
      },
    },
  ],
};
