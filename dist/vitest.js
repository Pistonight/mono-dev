import e from "node:fs";
import { i as t, n, t as r } from "./config.js";
import { o as i } from "./gen_vite.js";
import { _ as a, b as o, l as s, x as c } from "./util.js";
// src/cli/vitest.ts
var l = async (l) => {
	let { packageJsonPath: u, rootDir: d, cacheDir: f } = a();
	r(f);
	let p = JSON.parse(e.readFileSync(u, "utf-8")), m = await t(p, u);
	if ("err" in m) return o("failed to config package: " + m.err), 1;
	await n(p);
	let h = i(f, d);
	return h || c("using vite config from project root directly"), +!!(h ? s(d, [
		"--config",
		h,
		...l
	]) : s(d, l)).err;
};
export { l as runTest };
