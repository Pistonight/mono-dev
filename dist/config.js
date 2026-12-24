import "./gen_vite.js";
import e from "node:path";
import { C as t, b as n, f as r, h as i, x as a } from "./util.js";
import { a as o, n as s, s as c } from "./project.js";
import l from "node:fs/promises";
import u from "node:fs";
// src/config/gen_oxlint.ts
var d = async (n) => {
	let r = e.join(n, "oxlint.config.mts");
	return await t(r, "/* oxlint-disable */\nimport { configure } from \"mono-dev/oxlint-config\";\nexport default configure(import.meta.dirname);");
}, f = async (e, t) => {
	let n = p(e);
	return n.err ? n : await s(e, t);
}, p = (e) => e.private ? {} : { err: "'private' must be set to true to prevent accidental publishing; to pack for publishing please use mono publish" }, m = async (n, r) => {
	let i = [
		"*.yml",
		"*.yaml",
		"*.toml",
		"*.md",
		"*.html",
		"*.hbs",
		"tsconfig*.json",
		"eslint.config.js"
	], a = o(n, r);
	for (let e of a) e.includes("tsconfig") || e.includes("eslint.config.js") || i.push(e);
	return await t(e.join(r, ".prettierignore"), i.join("\n"));
}, h = async (i) => {
	let o = !1, s = /* @__PURE__ */ new Set(), d = [], f = [], p = [], m = /* @__PURE__ */ new Set(), h = i["pistonight/mono-dev"]?.nocheck;
	if (h) for (let e of h) e.startsWith("/") && !e.substring(1).includes("/") ? m.add(e.substring(1)) : e.includes("/") || m.add(e);
	let _ = (await l.readdir(".")).map(async (t) => {
		let n = e.basename(t), r;
		if (m.has(n)) p.push(t);
		else {
			try {
				r = await l.stat(t);
			} catch (e) {
				console.error(e), a(`cannot stat ${t}, skipping`);
				return;
			}
			if (r.isDirectory()) {
				let n = e.join(t, "env.d.ts");
				u.existsSync(n) ? d.push(t) : p.push(t);
			} else t !== "tsconfig.json" && t.startsWith("tsconfig.") && t.endsWith(".json") ? s.add(t) : t.match(/\.(c|m)?tsx?$/) && !t.startsWith("oxlint.config") && f.push(t);
		}
	});
	await Promise.all(_);
	let v = new Set(s);
	f.length && v.delete("tsconfig._.json"), d.forEach((e) => {
		v.delete(`tsconfig.${e}.json`), v.delete(`tsconfig.${e}__${r}.json`);
	});
	let y = d.map(async (e) => {
		let n = `tsconfig.${e}.json`, r = {
			compilerOptions: {
				...g.compilerOptions,
				tsBuildInfoFile: `node_modules/.mono/tsconfig.${e}.tsbuildinfo`,
				rootDir: "."
			},
			include: [e]
		}, i = await t(n, c(r) || "");
		return i.err ? i : (i.val && (o = !0), {});
	});
	v.size && (o = !0);
	let b = (async () => {
		for (let e of v) n(`removing ${e}`), await l.unlink(e);
	})();
	if (f.length) {
		let e = {
			compilerOptions: {
				...g.compilerOptions,
				tsBuildInfoFile: "node_modules/.mono/tsconfig._.tsbuildinfo",
				rootDir: "."
			},
			include: f
		}, n = await t("tsconfig._.json", c(e) || "");
		if (n.err) return n;
		n.val && (o = !0);
	}
	let x = f.length + d.length;
	await b;
	let S = await Promise.all(y);
	for (let e of S) if (e.err) return e;
	if (x) {
		let e = d.map((e) => ({ path: `./tsconfig.${e}.json` }));
		f.length && e.push({ path: "./tsconfig._.json" });
		let n = await t("tsconfig.json", c({
			compilerOptions: {},
			files: [],
			references: e
		}) || "");
		if (n.err) return n;
		n.val && (o = !0);
	} else u.existsSync("tsconfig.json") && (o = !0, n("removing tsconfig.json"), await l.unlink("tsconfig.json"));
	return { val: {
		changed: o,
		projectCount: x,
		nonTsDirectories: p
	} };
}, g = { compilerOptions: {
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
} }, _ = (e) => {
	let t = i();
	if (t) {
		if (!u.existsSync(e)) u.mkdirSync(e, { recursive: !0 }), u.writeFileSync(`${e}/version`, t);
		else {
			let r = !1;
			try {
				let i = u.readFileSync(`${e}/version`, "utf-8").trim();
				i !== t && (n(`cleaning cache because of version update: ${i} -> ${t}`), r = !0);
			} catch {
				r = !0;
			}
			if (r) {
				u.rmSync(e, {
					recursive: !0,
					force: !0
				}), u.mkdirSync(e, { recursive: !0 });
				try {
					u.writeFileSync(`${e}/version`, t);
				} catch {
					a("failed to write version file, will retry next time");
				}
			}
		}
	}
};
export { p as a, f as i, h as n, d as o, m as r, _ as t };
