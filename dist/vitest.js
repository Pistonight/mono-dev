import e from "node:fs";
import { i as t, n, t as r } from "./config.js";
import { o as i } from "./gen_vite.js";
import { b as a, c as o, g as s, y as c } from "./util.js";
// src/cli/vitest.ts
var l = async (l) => {
	let { packageJsonPath: u, rootDir: d, cacheDir: f } = s();
	r(f);
	let p = JSON.parse(e.readFileSync(u, "utf-8")), m = await t(p, u);
	if ("err" in m) return c("failed to config package: " + m.err), 1;
	await n(p);
	let h = i(f, d);
	return h || a("using vite config from project root directly"), +!!(h ? o(d, [
		"--config",
		h,
		...l
	]) : o(d, l)).err;
};
export { l as runTest };
