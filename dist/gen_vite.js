import e from "node:path";
import t, { readFileSync as n } from "node:fs";
import r from "node:child_process";
import i, { reactCompilerPreset as a } from "@vitejs/plugin-react";
import o from "@rolldown/plugin-babel";
import s from "babel-plugin-react-compiler";
import c from "vite-plugin-wasm";
import { load as l } from "js-yaml";
import { S as u, b as d, x as f, y as p } from "./util.js";
// src/plugins/vite_yaml.ts
var m = () => ({
	name: "vite-yaml",
	transform: {
		filter: { id: /\.ya?ml$/ },
		handler(e, t) {
			if (!t.endsWith(".yaml") && !t.endsWith(".yml")) return null;
			let r = n(t, "utf-8");
			if (r.length > 1e4) {
				let e = JSON.stringify(l(r));
				return {
					code: `export default JSON.parse(${JSON.stringify(e)});`,
					map: null
				};
			}
			return {
				code: `export default ${JSON.stringify(l(r))};`,
				map: null
			};
		}
	}
}), h = 4096, g = [], _ = [
	"react",
	"react-dom",
	"@pistonite/celera",
	"i18next",
	"react-i18next",
	"@pistonite/pure",
	"@pistonite/workex"
], v = (n, r) => {
	if (t.existsSync(e.join(r, "vite.config.ts")) || t.existsSync(e.join(r, "vite.config.js"))) return;
	let i = e.join(n, "vite-gen.config.js");
	return t.writeFileSync(i, "import { configure } from \"mono-dev/lib-build-config\"; export default configure({});"), i;
}, y = (e) => {
	let t = [];
	if (t.push(m()), p(e, "react")) {
		t.push(i());
		let e = a();
		e.preset = () => ({ plugins: [[s, {}]] }), t.push(o({ presets: [e] }));
	}
	return e["pistonight/mono-dev"]?.wasm && t.push(c()), t;
}, b = (n, i) => {
	let a = n["pistonight/mono-dev"]?.["import.meta.env"] || {}, o = { "import.meta.vitest": "undefined" };
	if (a.VERSION) {
		if (typeof a.VERSION == "string") {
			let n = e.resolve(e.dirname(i), a.VERSION), r;
			try {
				r = t.readFileSync(n, "utf-8");
			} catch {
				d(`failed to resolve file for import.meta.env.VERSION: ${n}`), process.exit(1);
			}
			let s;
			try {
				s = JSON.parse(r);
			} catch {
				d(`failed to parse file for import.meta.env.VERSION: ${n}`), process.exit(1);
			}
			let c = String(s.version);
			f("import.meta.env.VERSION: " + c), o["import.meta.env.VERSION"] = JSON.stringify(c);
		} else {
			let e = String(n.version);
			f("import.meta.env.VERSION: " + e), o["import.meta.env.VERSION"] = JSON.stringify(e);
		}
	}
	if (a.COMMIT) {
		let e = r.spawnSync("git", ["rev-parse", "HEAD"], { encoding: "utf-8" }).stdout.trim();
		f("import.meta.env.COMMIT: " + e), o["import.meta.env.COMMIT"] = JSON.stringify(e);
	}
	return o;
}, x = (e, t) => {
	let n = "sourcemap" in t ? t.sourcemap : !0;
	return e.build ||= {}, "sourcemap" in e.build ? "sourcemap" in t && (u("build.sourcemap is specified in both mono-dev and vite, consider removing one of them"), u("using build.sourcemap as specified in vite config")) : e.build.sourcemap = n, e.build.chunkSizeWarningLimit || (e.build.chunkSizeWarningLimit = h), e.build;
}, S = (e, t) => {
	e.test ||= {};
	let n = "src/**/*.{ts,mts,cts,tsx}";
	return e.test.includeSource ? e.test.includeSource.push(n) : e.test.includeSource = [n], e.test.server || (e.test.server = {}), e.test.server.deps || (e.test.server.deps = {}), e.test.server.deps.inline !== !0 && (e.test.server.deps.inline ? e.test.server.deps.inline.push(...g) : e.test.server.deps.inline = g), t.jsdom && (e.test.environment ? (u("test.environment is specified in vite and jsdom is specified in mono-dev, consider removing one of them"), u("using test.environment as specified in vite config")) : e.test.environment = "jsdom"), e.test;
};
export { S as a, y as i, x as n, v as o, b as r, _ as t };
