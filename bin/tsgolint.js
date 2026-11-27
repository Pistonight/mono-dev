import { executeShim } from "../dist/cli/index.js";
// oxlint need to find tsgolint as the type-aware backend, so we export
// a shim
executeShim("tsgolint");
