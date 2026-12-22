/**
 * The year of the build, in Brasília. `vite.config.ts` replaces it with a literal in the server and
 * the browser bundles alike. A component that calls `new Date()` while rendering gives the browser
 * another answer than the prerendered HTML once the year turns, and React fails hydration.
 */
declare const __BUILD_YEAR__: number;
