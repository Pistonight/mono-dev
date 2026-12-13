import e from "node:path";
import t from "node:fs";
import { Application as n } from "typedoc";
import { i as r, n as i, t as a } from "./config.js";
import { _ as o, b as s } from "./util.js";
import { o as c } from "./project.js";
// src/cli/doc.ts
var l = async (l) => {
	let u = l.includes("--json"), { packageJsonPath: d, rootDir: f, cacheDir: p } = o();
	a(p);
	let m = JSON.parse(t.readFileSync(d, "utf-8")), h = await r(m, d);
	if ("err" in h) return s("failed to config package: " + h.err), 1;
	let g = await i(m);
	if ("err" in g) return s("failed to config typescript: " + g.err), 1;
	if (!g.val.projectCount) return s("no typescript directory, cannot generate doc"), 1;
	let _ = c(f, m, !0);
	if ("err" in _) return s("failed to parse exports: " + _.err), 1;
	let { exports: v } = _.val;
	if (!v.length) return s("exports are empty, cannot generate doc"), 1;
	let y = e.join(f, "tsconfig.src.json"), { typedocThemeOxidePlugin: b } = await import("./vendored/typedoc-theme-oxide/dist/plugin/index.js"), x = {
		entryPoints: v.map(({ sourcePathAbs: e }) => e),
		entryPointStrategy: "resolve",
		out: e.join(f, u ? "docs.json" : "docs"),
		theme: "oxide",
		plugin: [b],
		tsconfig: y,
		highlightLanguages: [
			"typescript",
			"css",
			"rust",
			"bash",
			"tsx"
		]
	}, S = await n.bootstrapWithPlugins(x), C = await S.convert();
	return C ? (u ? await S.generateJson(C, x.out) : await S.generateDocs(C, x.out), 0) : (s("failed to process project with typedoc"), 61);
};
export { l as runDoc };
