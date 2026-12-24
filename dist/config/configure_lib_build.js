import e from "node:path";
import t from "node:fs";
import { defineConfig as n } from "vite";
import { _ as r, b as i, x as a, y as o } from "../util.js";
import { o as s } from "../project.js";
import { a as c, i as l, n as u, r as d } from "../gen_vite.js";
// src/config/configure_lib_build.ts
var f = async (e) => {
	let t = await e;
	return n(typeof t == "function" ? async (e) => p(e, await t(e)) : async (e) => p(e, t));
}, p = (n, f) => {
	let p = r(), m = e.dirname(p), h = JSON.parse(t.readFileSync(p, "utf-8")), g = h["pistonight/mono-dev"] || {};
	i("injecting lib-build configuration to vite"), f.plugins ? f.plugins.push(...l(h)) : f.plugins = l(h), f.define = f.define ? {
		...d(h, p),
		...f.define
	} : d(h, p);
	let _ = u(f, g), v = s(m, h);
	"err" in v && (o("failed to parse exports: " + v.err), process.exit(1));
	let { exports: y } = v.val;
	y.length || (o("must define at least one exports in 'exports' field to build library"), process.exit(1));
	let b = Object.fromEntries(y.map(({ entryName: e, sourcePathAbs: t }) => [e === "." ? "index" : e, t])), x = Object.fromEntries(y.map(({ entryName: e, distPathRel: t }) => [e === "." ? "index" : e, t]));
	_.lib ? "entry" in _.lib && (o("build.lib.entry must NOT be specified in vite; it is automatically determined based on exports"), process.exit(1)) : _.lib = { entry: b }, "fileName" in _.lib && (o("build.lib.fileName must NOT be specified in vite; it is automatically determined based on exports"), process.exit(1)), _.lib.fileName = (e, t) => {
		if (!(t in x)) throw Error("unexpected unknown entry point: " + t);
		return x[t];
	}, _.lib.formats || (_.lib.formats = ["es"]);
	let S = /* @__PURE__ */ new Set();
	if (h.dependencies) for (let e in h.dependencies) S.add(e);
	if (h.peerDependencies) for (let e in h.peerDependencies) S.add(e);
	if (h.optionalDependencies) for (let e in h.optionalDependencies) S.add(e);
	let C = Array.from(S);
	for (let e of S) C.push(RegExp("^" + e + "/"));
	if (g.lib === "node" && (C.push(/^node:/), C.push("assert", "buffer", "child_process", "crypto", "fs", "fs/promises", "http", "http2", "https", "inspector", "module", "os", "path", "path/posix", "path/win32", "url", "util", "zlib")), _.rolldownOptions ||= {}, typeof _.rolldownOptions.external == "function") {
		a("build.rolldownOptions.external is a function which is REALLY BAD for perf");
		let e = _.rolldownOptions.external;
		_.rolldownOptions.external = (t, n, r) => {
			for (let e of C) if (typeof e == "string") {
				if (e === t) return !0;
			} else if (t.match(e)) return !0;
			return e(t, n, r);
		};
	} else Array.isArray(_.rolldownOptions.external) ? _.rolldownOptions.external.push(...C) : _.rolldownOptions.external ? _.rolldownOptions.external = [_.rolldownOptions.external, ...C] : _.rolldownOptions.external = C;
	return _.rolldownOptions.output || (_.rolldownOptions.output = {}), g.minify === !0 && (Array.isArray(_.rolldownOptions.output) ? a("build.rolldownOptions.output is an array, not injecting minify option") : _.rolldownOptions.output.minify === void 0 ? _.rolldownOptions.output.minify = !0 : a("build.rolldownOptions.output.minify is already specified, not injecting minify option")), c(f, g), f;
};
export { f as configure, p as patchUserConfigWithMonodev };
