import "./gen_vite.js";
import e from "node:path";
import t from "node:fs";
import { C as n, S as r, g as i, p as a, w as o, x as s } from "./util.js";
import { a as c, n as l, s as u } from "./project.js";
import d from "node:fs/promises";
// src/config/gen_eslint.ts
var f = (r) => {
	let i = e.join(r, "eslint.config.js");
	t.writeFileSync(i, n("import { configure } from \"mono-dev/eslint-config\"; export default configure();"));
}, p = async (t) => {
	let n = e.join(t, "oxlint.config.mts");
	return await o(n, "/* oxlint-disable */\nimport { configure } from \"mono-dev/oxlint-config\";\nexport default configure(import.meta.dirname);");
}, m = async (e, t) => {
	let n = h(e);
	return n.err ? n : await l(e, t);
}, h = (e) => e.private ? {} : { err: "'private' must be set to true to prevent accidental publishing; to pack for publishing please use mono publish" }, g = async (t, n) => {
	let r = [
		"*.yml",
		"*.yaml",
		"*.toml",
		"*.md",
		"*.html",
		"*.hbs",
		"tsconfig*.json",
		"eslint.config.js"
	], i = c(t, n);
	for (let e of i) e.includes("tsconfig") || e.includes("eslint.config.js") || r.push(e);
	return await o(e.join(n, ".prettierignore"), r.join("\n"));
}, _ = async (n) => {
	let i = !1, c = /* @__PURE__ */ new Set(), l = [], f = [], p = [], m = /* @__PURE__ */ new Set(), h = n["pistonight/mono-dev"]?.nocheck;
	if (h) for (let e of h) e.startsWith("/") && !e.substring(1).includes("/") ? m.add(e.substring(1)) : e.includes("/") || m.add(e);
	let g = (await d.readdir(".")).map(async (n) => {
		let i = e.basename(n);
		if (m.has(i)) {
			p.push(n);
			return;
		}
		let a;
		try {
			a = await d.stat(n);
		} catch (e) {
			console.error(e), r(`cannot stat ${n}, skipping`);
			return;
		}
		if (a.isDirectory()) {
			let r = e.join(n, "env.d.ts");
			t.existsSync(r) ? l.push(n) : p.push(n);
		} else n !== "tsconfig.json" && n.startsWith("tsconfig.") && n.endsWith(".json") ? c.add(n) : n.match(/\.(c|m)?tsx?$/) && !n.startsWith("oxlint.config") && f.push(n);
	});
	await Promise.all(g);
	let _ = new Set(c);
	f.length && _.delete("tsconfig._.json"), l.forEach((e) => {
		_.delete(`tsconfig.${e}.json`), _.delete(`tsconfig.${e}__${a}.json`);
	});
	let y = l.map(async (e) => {
		let t = `tsconfig.${e}.json`, n = {
			compilerOptions: {
				...v.compilerOptions,
				tsBuildInfoFile: `node_modules/.mono/tsconfig.${e}.tsbuildinfo`,
				rootDir: "."
			},
			include: [e]
		}, r = await o(t, u(n) || "");
		return r.err ? r : (r.val && (i = !0), {});
	});
	_.size && (i = !0);
	let b = (async () => {
		for (let e of _) s(`removing ${e}`), await d.unlink(e);
	})();
	if (f.length) {
		let e = {
			compilerOptions: {
				...v.compilerOptions,
				tsBuildInfoFile: "node_modules/.mono/tsconfig._.tsbuildinfo",
				rootDir: "."
			},
			include: f
		}, t = await o("tsconfig._.json", u(e) || "");
		if (t.err) return t;
		t.val && (i = !0);
	}
	let x = f.length + l.length;
	await b;
	let S = await Promise.all(y);
	for (let e of S) if (e.err) return e;
	if (x) {
		let e = l.map((e) => ({ path: `./tsconfig.${e}.json` }));
		f.length && e.push({ path: "./tsconfig._.json" });
		let t = await o("tsconfig.json", u({
			compilerOptions: {},
			files: [],
			references: e
		}) || "");
		if (t.err) return t;
		t.val && (i = !0);
	} else t.existsSync("tsconfig.json") && (i = !0, s("removing tsconfig.json"), await d.unlink("tsconfig.json"));
	return { val: {
		changed: i,
		projectCount: x,
		nonTsDirectories: p
	} };
}, v = { compilerOptions: {
	noEmit: !0,
	composite: !0,
	incremental: !0,
	lib: ["esnext"],
	target: "esnext",
	useDefineForClassFields: !0,
	jsx: "preserve",
	moduleDetection: "force",
	module: "esnext",
	moduleResolution: "bundler",
	typeRoots: [],
	types: [],
	allowImportingTsExtensions: !0,
	resolveJsonModule: !0,
	allowJs: !1,
	checkJs: !1,
	isolatedModules: !0,
	forceConsistentCasingInFileNames: !0,
	strict: !0,
	noImplicitOverride: !0,
	noFallthroughCasesInSwitch: !0,
	skipLibCheck: !0,
	declaration: !0,
	emitDeclarationOnly: !0,
	stableTypeOrdering: !0
} }, y = (e) => {
	let n = i();
	if (n) {
		if (!t.existsSync(e)) t.mkdirSync(e, { recursive: !0 }), t.writeFileSync(`${e}/version`, n);
		else {
			let i = !1;
			try {
				let r = t.readFileSync(`${e}/version`, "utf-8").trim();
				r !== n && (s(`cleaning cache because of version update: ${r} -> ${n}`), i = !0);
			} catch {
				i = !0;
			}
			if (i) {
				t.rmSync(e, {
					recursive: !0,
					force: !0
				}), t.mkdirSync(e, { recursive: !0 });
				try {
					t.writeFileSync(`${e}/version`, n);
				} catch {
					r("failed to write version file, will retry next time");
				}
			}
		}
	}
};
export { h as a, m as i, _ as n, p as o, g as r, f as s, y as t };
