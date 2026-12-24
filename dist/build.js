import e from "node:path";
import t from "node:fs";
import { i as n, n as r, t as i } from "./config.js";
import { S as a, b as o, d as s, f as c, g as l, o as u, r as d, x as f, y as p } from "./util.js";
import { o as m } from "./gen_vite.js";
import { o as h, s as g } from "./project.js";
// src/cli/build.ts
var _ = async () => {
	let { packageJsonPath: _, rootDir: v, cacheDir: y } = l();
	i(y);
	let b = JSON.parse(t.readFileSync(_, "utf-8")), x = b["pistonight/mono-dev"] || {};
	if (!x.lib) return p("package.json mono dev option 'lib' must be true or \"node\" to build library"), 1;
	let S = await n(b, _);
	if ("err" in S) return p("failed to config package: " + S.err), 1;
	await r(b);
	let C = h(v, b, !0);
	if ("err" in C) return p("failed to parse exports: " + C.err), 1;
	let w = m(y, v);
	w || o("using vite config from project root directly");
	let T = e.join(v, "tsconfig.src.json"), E = JSON.parse(t.readFileSync(T, "utf-8")), D = `${y}/tsconfig.src__${c}.tsbuildinfo`;
	t.existsSync(D) && t.unlinkSync(D);
	let O = x.nodts, k = e.join(v, "tsconfig.src__" + c + ".json");
	if (!O) {
		E.compilerOptions.tsBuildInfoFile = D, E.compilerOptions.noEmit = !1, E.compilerOptions.outDir = e.join(s, c);
		let n = "sourcemap" in x ? !!x.sourcemap : !0;
		E.compilerOptions.declarationMap = n, E.exclude = [
			"**/*.test.ts",
			"**/*.test.mts",
			"**/*.test.cts",
			"**/*.test.tsx"
		], t.writeFileSync(k, a(g(E) || ""));
	}
	let A = w ? u(v, [
		"build",
		"--config",
		w
	]) : u(v, ["build"]);
	if ("err" in A) return p("bundle with vite failed: " + A.err), 21;
	if (O) f("skipping dts since nodts is true");
	else {
		let e = Date.now(), t = d(v, ["-p", k]);
		if ("err" in t) return p("dts generation with tsc failed: " + t.err), 31;
		let n = Math.floor(Date.now() - e);
		o(`dts generated (${n}ms)`);
	}
	return 0;
};
export { _ as runBuild };
