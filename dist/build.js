import e from "node:path";
import t from "node:fs";
import { i as n, n as r, t as i } from "./config.js";
import { C as a, S as o, _ as s, b as c, f as l, i as u, p as d, s as f, x as p } from "./util.js";
import { o as m } from "./gen_vite.js";
import { o as h, s as g } from "./project.js";
// src/cli/build.ts
var _ = async () => {
	let { packageJsonPath: _, rootDir: v, cacheDir: y } = s();
	i(y);
	let b = JSON.parse(t.readFileSync(_, "utf-8")), x = b["pistonight/mono-dev"] || {};
	if (!x.lib) return c("package.json mono dev option 'lib' must be true or \"node\" to build library"), 1;
	let S = await n(b, _);
	if ("err" in S) return c("failed to config package: " + S.err), 1;
	await r(b);
	let C = h(v, b, !0);
	if ("err" in C) return c("failed to parse exports: " + C.err), 1;
	let w = m(y, v);
	w || p("using vite config from project root directly");
	let T = e.join(v, "tsconfig.src.json"), E = JSON.parse(t.readFileSync(T, "utf-8")), D = `${y}/tsconfig.src__${d}.tsbuildinfo`;
	t.existsSync(D) && t.unlinkSync(D);
	let O = x.nodts, k = e.join(v, "tsconfig.src__" + d + ".json");
	if (!O) {
		E.compilerOptions.tsBuildInfoFile = D, E.compilerOptions.noEmit = !1, E.compilerOptions.outDir = e.join(l, d);
		let n = "sourcemap" in x ? !!x.sourcemap : !0;
		E.compilerOptions.declarationMap = n, E.exclude = [
			"**/*.test.ts",
			"**/*.test.mts",
			"**/*.test.cts",
			"**/*.test.tsx"
		], t.writeFileSync(k, a(g(E) || ""));
	}
	let A = w ? f(v, [
		"build",
		"--config",
		w
	]) : f(v, ["build"]);
	if ("err" in A) return c("bundle with vite failed: " + A.err), 21;
	if (O) o("skipping dts since nodts is true");
	else {
		let e = Date.now(), t = u(v, ["-p", k]);
		if ("err" in t) return c("dts generation with tsc failed: " + t.err), 31;
		let n = Math.floor(Date.now() - e);
		p(`dts generated (${n}ms)`);
	}
	return 0;
};
export { _ as runBuild };
