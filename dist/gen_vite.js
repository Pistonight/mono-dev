import e from "node:path";
import t from "node:fs";
import n from "node:child_process";
import r, { reactCompilerPreset as i } from "@vitejs/plugin-react";
import a from "@rolldown/plugin-babel";
import o from "babel-plugin-react-compiler";
import s from "vite-plugin-wasm";
import { t as c } from "./plugins.js";
import { S as l, b as u, x as d, y as f } from "./util.js";
// src/config/gen_vite.ts
var p = 4096, m = [/@fluentui\/react-/], h = [
	"react",
	"react-dom",
	"@pistonite/celera",
	"i18next",
	"react-i18next",
	"@pistonite/pure",
	"@pistonite/workex"
], g = (n, r) => {
	if (t.existsSync(e.join(r, "vite.config.ts")) || t.existsSync(e.join(r, "vite.config.js"))) return;
	let i = e.join(n, "vite-gen.config.js");
	return t.writeFileSync(i, "import { configure } from \"mono-dev/lib-build-config\"; export default configure({});"), i;
}, _ = (e) => {
	let t = [];
	if (t.push(c()), f(e, "react")) {
		t.push(r());
		let e = i();
		e.preset = () => ({ plugins: [[o, {}]] }), t.push(a({ presets: [e] }));
	}
	return e["pistonight/mono-dev"]?.wasm && t.push(s()), t;
}, v = (r, i) => {
	let a = r["pistonight/mono-dev"]?.["import.meta.env"] || {}, o = { "import.meta.vitest": "undefined" };
	if (a.VERSION) {
		if (typeof a.VERSION == "string") {
			let n = e.resolve(e.dirname(i), a.VERSION), r;
			try {
				r = t.readFileSync(n, "utf-8");
			} catch {
				u(`failed to resolve file for import.meta.env.VERSION: ${n}`), process.exit(1);
			}
			let s;
			try {
				s = JSON.parse(r);
			} catch {
				u(`failed to parse file for import.meta.env.VERSION: ${n}`), process.exit(1);
			}
			let c = String(s.version);
			d("import.meta.env.VERSION: " + c), o["import.meta.env.VERSION"] = JSON.stringify(c);
		} else {
			let e = String(r.version);
			d("import.meta.env.VERSION: " + e), o["import.meta.env.VERSION"] = JSON.stringify(e);
		}
	}
	if (a.COMMIT) {
		let e = n.spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout.trim();
		d("import.meta.env.COMMIT: " + e), o["import.meta.env.COMMIT"] = JSON.stringify(e);
	}
	return o;
}, y = (e, t) => {
	let n = "sourcemap" in t ? t.sourcemap : !0;
	return e.build ||= {}, "sourcemap" in e.build ? "sourcemap" in t && (l("build.sourcemap is specified in both mono-dev and vite, consider removing one of them"), l("using build.sourcemap as specified in vite config")) : e.build.sourcemap = n, e.build.chunkSizeWarningLimit || (e.build.chunkSizeWarningLimit = p), e.build;
}, b = (e, t) => {
	e.test ||= {};
	let n = "src/**/*.{ts,mts,cts,tsx}";
	return e.test.includeSource ? e.test.includeSource.push(n) : e.test.includeSource = [n], e.test.server || (e.test.server = {}), e.test.server.deps || (e.test.server.deps = {}), e.test.server.deps.inline !== !0 && (e.test.server.deps.inline ? e.test.server.deps.inline.push(...m) : e.test.server.deps.inline = m), t.jsdom && (e.test.environment ? (l("test.environment is specified in vite and jsdom is specified in mono-dev, consider removing one of them"), l("using test.environment as specified in vite config")) : e.test.environment = "jsdom"), e.test;
};
export { b as a, _ as i, y as n, g as o, v as r, h as t };
