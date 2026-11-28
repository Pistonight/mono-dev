import { executeTsgoLintShim } from "../dist/cli/shims.js";
// oxlint need to find tsgolint as the type-aware backend, so we export
// a shim
executeTsgoLintShim();
