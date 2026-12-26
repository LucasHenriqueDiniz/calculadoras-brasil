/**
 * The day of the build in Brasília, as YYYY-MM-DD. `vite.config.ts` replaces it with a literal in
 * the server and the browser bundles alike. A component that calls `new Date()` while rendering
 * gives the browser another answer than the prerendered HTML on a later day, and React fails
 * hydration.
 */
declare const __BUILD_DAY__: string;
