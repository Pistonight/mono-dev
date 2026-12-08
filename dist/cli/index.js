import { C as e, S as t, _ as n, b as r, f as i, g as a, i as o, l as s, m as c, n as l, p as u, r as d, s as f, t as p, x as m } from "../util.js";
import h from "node:path";
import g from "node:fs";
import { o as _ } from "../gen_vite.js";
import { i as v, n as y, r as b, t as x } from "../project.js";
import S from "node:fs/promises";
import C, { execSync as w } from "node:child_process";
import { Application as T } from "typedoc";
import { load as E } from "typedoc-theme-oxide";
import { load as D } from "js-yaml";
// src/config/gen_eslint.ts
var O = (t) => {
	let n = h.join(t, "eslint.config.js");
	g.writeFileSync(n, e("import { configure } from \"mono-dev/eslint-config\"; export default configure();"));
}, k = (t) => {
	let n = h.join(t, "oxlint.config.mts");
	g.writeFileSync(n, e("/* oxlint-disable */\nimport { configure } from \"mono-dev/oxlint-config\";\nexport default configure(import.meta.dirname);"));
}, A = async (e, t) => e.private ? await x(e, t) : { err: "'private' must be set to true to prevent accidental publishing; to pack for publishing please use mono publish" }, j = (t, n) => {
	let r = [
		"*.yml",
		"*.yaml",
		"*.toml",
		"*.md",
		"*.html",
		"*.hbs",
		"tsconfig*.json",
		"eslint.config.js"
	], i = y(t, n);
	for (let e of i) e.includes("tsconfig") || e.includes("eslint.config.js") || r.push(e);
	g.writeFileSync(h.join(n, ".prettierignore"), e(r.join("\n")));
}, M = async (n) => {
	let r = /* @__PURE__ */ new Set(), i = [], a = [], o = [], s = /* @__PURE__ */ new Set(), c = n["pistonight/mono-dev"]?.nocheck;
	if (c) for (let e of c) e.startsWith("/") && !e.substring(1).includes("/") ? s.add(e.substring(1)) : e.includes("/") || s.add(e);
	let l = (await S.readdir(".")).map(async (e) => {
		let n = h.basename(e);
		if (s.has(n)) {
			o.push(e);
			return;
		}
		let c;
		try {
			c = await S.stat(e);
		} catch (n) {
			console.error(n), t(`cannot stat ${e}, skipping`);
			return;
		}
		if (c.isDirectory()) {
			let t = h.join(e, "env.d.ts");
			g.existsSync(t) ? i.push(e) : o.push(e);
		} else e !== "tsconfig.json" && e.startsWith("tsconfig.") && e.endsWith(".json") ? r.add(e) : e.match(/\.(c|m)?tsx?$/) && !e.startsWith("oxlint.config") && a.push(e);
	});
	await Promise.all(l);
	let d = new Set(r);
	a.length && d.delete("tsconfig._.json"), i.forEach((e) => {
		d.delete(`tsconfig.${e}.json`), d.delete(`tsconfig.${e}__${u}.json`);
	});
	let f = i.map(async (t) => {
		let n = `tsconfig.${t}.json`, r = {
			compilerOptions: {
				...N.compilerOptions,
				tsBuildInfoFile: `node_modules/.mono/tsconfig.${t}.tsbuildinfo`,
				rootDir: "."
			},
			include: [t]
		};
		await S.writeFile(n, e(v(r) || ""));
	}), p = (async () => {
		for (let e of d) m(`removing ${e}`), await S.unlink(e);
	})();
	if (a.length) {
		let t = {
			compilerOptions: {
				...N.compilerOptions,
				tsBuildInfoFile: "node_modules/.mono/tsconfig._.tsbuildinfo",
				rootDir: "."
			},
			include: a
		};
		await S.writeFile("tsconfig._.json", e(v(t) || ""));
	}
	let _ = a.length + i.length;
	if (await p, await Promise.all(f), _) {
		let t = i.map((e) => ({ path: `./tsconfig.${e}.json` }));
		a.length && t.push({ path: "./tsconfig._.json" });
		let n = {
			compilerOptions: {},
			files: [],
			references: t
		};
		await S.writeFile("tsconfig.json", e(v(n) || ""));
	} else g.existsSync("tsconfig.json") && (m("removing tsconfig.json"), await S.unlink("tsconfig.json"));
	return {
		projectCount: _,
		nonTsDirectories: o
	};
}, N = { compilerOptions: {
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
} }, P = (e) => {
	let n = a();
	if (n) {
		if (!g.existsSync(e)) g.mkdirSync(e, { recursive: !0 }), g.writeFileSync(`${e}/version`, n);
		else {
			let r = !1;
			try {
				let t = g.readFileSync(`${e}/version`, "utf-8").trim();
				t !== n && (m(`cleaning cache because of version update: ${t} -> ${n}`), r = !0);
			} catch {
				r = !0;
			}
			if (r) {
				g.rmSync(e, {
					recursive: !0,
					force: !0
				}), g.mkdirSync(e, { recursive: !0 });
				try {
					g.writeFileSync(`${e}/version`, n);
				} catch {
					t("failed to write version file, will retry next time");
				}
			}
		}
	}
}, F = async () => {
	let { packageJsonPath: a, rootDir: s, cacheDir: c } = n();
	P(c);
	let l = JSON.parse(g.readFileSync(a, "utf-8")), d = l["pistonight/mono-dev"] || {};
	if (!d.lib) return r("package.json mono dev option 'lib' must be true or \"node\" to build library"), 1;
	let p = await A(l, a);
	if ("err" in p) return r("failed to config package: " + p.err), 1;
	await M(l);
	let y = b(s, l, !0);
	if ("err" in y) return r("failed to parse exports: " + y.err), 1;
	let x = _(c, s);
	x || m("using vite config from project root directly");
	let S = h.join(s, "tsconfig.src.json"), C = JSON.parse(g.readFileSync(S, "utf-8")), w = `${c}/tsconfig.src__${u}.tsbuildinfo`;
	g.existsSync(w) && g.unlinkSync(w);
	let T = d.nodts, E = h.join(s, "tsconfig.src__" + u + ".json");
	if (!T) {
		C.compilerOptions.tsBuildInfoFile = w, C.compilerOptions.noEmit = !1, C.compilerOptions.outDir = h.join(i, u);
		let t = "sourcemap" in d ? !!d.sourcemap : !0;
		C.compilerOptions.declarationMap = t, C.exclude = [
			"**/*.test.ts",
			"**/*.test.mts",
			"**/*.test.cts",
			"**/*.test.tsx"
		], g.writeFileSync(E, e(v(C) || ""));
	}
	let D = x ? f(s, [
		"build",
		"--config",
		x
	]) : f(s, ["build"]);
	if ("err" in D) return r("bundle with vite failed: " + D.err), 21;
	if (T) t("skipping dts since nodts is true");
	else {
		let e = Date.now(), t = o(s, ["-p", E]);
		if ("err" in t) return r("dts generation with tsc failed: " + t.err), 31;
		let n = Math.floor(Date.now() - e);
		m(`dts generated (${n}ms)`);
	}
	return 0;
}, ee = async (e) => {
	let { packageJsonPath: t, rootDir: i, cacheDir: a } = n();
	P(a);
	let o = JSON.parse(g.readFileSync(t, "utf-8")), s = o["pistonight/mono-dev"]?.oxlint, c = await A(o, t);
	if ("err" in c) return r("failed to config package: " + c.err), 1;
	(await M(o)).projectCount && (s ? k(i) : O(i)), j(o, i);
	let l = e.includes("--fix") || e.includes("-f");
	if (l) {
		if (!I(i)) return 31;
		if (!z(i, a, l)) return 51;
		if (s) {
			if (!R(i, l)) return 41;
		} else if (!L(i, a, l)) return 41;
	} else {
		if (!I(i)) return 31;
		if (s) {
			if (!R(i, l)) return 41;
		} else if (!L(i, a, l)) return 41;
		if (!z(i, a, l)) return 51;
	}
	return 0;
}, I = (e) => {
	let t = Date.now();
	if ("err" in o(e, ["--build", "--pretty"])) return r("typeck failed!"), !1;
	let n = Math.floor(Date.now() - t);
	return m(`typeck passed (${n}ms)`), !0;
}, L = (e, t, n) => {
	let i = [
		".",
		"--color",
		"--report-unused-disable-directives",
		"--max-warnings=0",
		"--cache",
		"--cache-location",
		h.join(t, ".eslint-cache")
	];
	n && i.push("--fix");
	let a = Date.now();
	if ("err" in p(e, i)) return r("eslint failed!"), !1;
	let o = Math.floor(Date.now() - a);
	return m(`eslint passed (${o}ms)`), !0;
}, R = (e, t) => {
	let n = [
		".",
		"--report-unused-disable-directives",
		"--deny-warnings"
	];
	t && n.push("--fix");
	let i = Date.now();
	if ("err" in l(e, n)) return r("oxlint failed!"), !1;
	let a = Math.floor(Date.now() - i);
	return m(`oxlint passed (${a}ms)`), !0;
}, z = (e, t, n) => {
	let i = h.join(e, ".prettierignore"), a = h.join(t, ".prettier-cache"), o = h.join(c, "bin", "prettier-wrapper.js"), s = Date.now(), l = C.spawnSync(process.argv[0], [
		o,
		i,
		a,
		n ? "-f" : "-c"
	], {
		cwd: e,
		stdio: "pipe"
	});
	if (l.error) return r("failed to spawn prettier: " + l.error), !1;
	if (l.status) {
		let e = l.stderr.toString("utf-8").trim();
		return console.warn(e.split("\n").map((e) => (e.startsWith("[warn]") && (e = e.substring(6)), e.replace("Run Prettier with --write to fix.", "").trimEnd())).join("\n")), r("prettier failed!"), !1;
	}
	let u = Math.floor(Date.now() - s);
	return m(`prettier passed (${u}ms)`), !0;
}, B = async (e) => {
	let { packageJsonPath: t, rootDir: i, cacheDir: a } = n();
	P(a);
	let o = JSON.parse(g.readFileSync(t, "utf-8")), s = o["pistonight/mono-dev"]?.oxlint, c = await A(o, t);
	return "err" in c ? (r("failed to config package: " + c.err), 1) : ((await M(o)).projectCount ? s ? k(i) : O(i) : m("not generating eslint config because no typescript directories exist"), m("config generated"), 0);
}, V = async (e) => {
	let t = e.includes("--json"), { packageJsonPath: i, rootDir: a, cacheDir: o } = n();
	P(o);
	let s = JSON.parse(g.readFileSync(i, "utf-8")), c = await A(s, i);
	if ("err" in c) return r("failed to config package: " + c.err), 1;
	if (!(await M(s)).projectCount) return r("no typescript directory, cannot generate doc"), 1;
	let l = b(a, s, !0);
	if ("err" in l) return r("failed to parse exports: " + l.err), 1;
	let { exports: u } = l.val;
	if (!u.length) return r("exports are empty, cannot generate doc"), 1;
	let d = h.join(a, "tsconfig.src.json"), f = {
		entryPoints: u.map(({ sourcePathAbs: e }) => e),
		entryPointStrategy: "resolve",
		out: h.join(a, t ? "docs.json" : "docs"),
		theme: "oxide",
		plugin: [E],
		tsconfig: d,
		highlightLanguages: [
			"typescript",
			"css",
			"rust",
			"bash",
			"tsx"
		]
	}, p = await T.bootstrapWithPlugins(f), m = await p.convert();
	return m ? (t ? await p.generateJson(m, f.out) : await p.generateDocs(m, f.out), 0) : (r("failed to process project with typedoc"), 61);
}, H = async (a) => {
	let o = a.includes("-n") || a.includes("--dry-run"), { rootDir: s, packageJsonPath: c, cacheDir: l } = n();
	g.existsSync(l) || g.mkdirSync(l, { recursive: !0 });
	let f = h.join(l, "pnpm-pack.temp.tgz");
	if ((await d("pnpm", s, [
		"pack",
		"--out",
		f
	])).err) return r("pnpm pack failed!"), 81;
	let p = h.join(l, "pnpm-pack.temp");
	if (g.existsSync(p) && g.rmSync(p, {
		recursive: !0,
		force: !0
	}), g.mkdirSync(p, { recursive: !0 }), (await d("tar", p, ["-xzf", "../pnpm-pack.temp.tgz"])).err) return r("tgz extract failed!"), 91;
	let _ = h.join(p, "package", "package.json"), v = JSON.parse(g.readFileSync(_, "utf8")), y = JSON.parse(g.readFileSync(c, "utf8")), x = !!v["pistonight/mono-dev"]?.publish;
	delete v.private, delete v["pistonight/mono-dev"], delete v.devEngines;
	let S = b(s, y);
	if ("err" in S) return r("failed to parse exports: " + S.err), 1;
	if (v.exports) {
		if (typeof v.exports == "string") return r("failed to parse exports: 'exports' field must be an object"), 1;
		let e = y["pistonight/mono-dev"]?.compile || {};
		for (let { entryName: t, distPathRel: n, distDtsPathRel: r } of S.val.exports) {
			let a = t === "." ? "." : "./" + t;
			a in e || (v.exports[a] = {
				import: "./" + i + "/" + n,
				types: "./" + i + "/" + r
			});
		}
	}
	if (v.imports) for (let e in v.imports) {
		if (!e.startsWith("#")) continue;
		let t = v.imports[e];
		if (!t.startsWith("./src") || !t.match(/\.(c|m)?tsx?$/)) continue;
		let n = t.lastIndexOf("."), r = t.substring(2, n), a = "./" + i + "/" + u + "/" + r + ".d.ts";
		v.imports[e] = a;
	}
	let C = !0;
	if (v.files) {
		for (let e of v.files) if (e.startsWith("dist")) {
			t("not adding 'dist/**/*' to files since there are dist paths specified in original package.json"), C = !1;
			break;
		}
	}
	C && (m("adding 'dist/**/*' to files in package.json"), v.files ? v.files.push("dist/**/*") : v.files = ["dist/**/*"]), v.devDependencies && U(v.devDependencies), g.writeFileSync(_, e(JSON.stringify(v, void 0, 2)));
	let w = h.join(p, "package", "dist");
	g.existsSync(w) && g.rmSync(w, {
		recursive: !0,
		force: !0
	}), g.cpSync(h.join(s, "dist"), w, { recursive: !0 });
	let T = h.join(l, "pnpm-packed.tgz");
	return (await d("tar", l, [
		"-czf",
		"pnpm-packed.tgz",
		"-C",
		"pnpm-pack.temp",
		"package"
	])).err ? (r("tgz creation failed!"), 91) : (m("unpacked at: node_modules/.mono/pnpm-pack.temp/package"), m("packed at: " + T), o ? (m("dry-run, stopping"), 0) : x ? (await d("pnpm", s, [
		"publish",
		T,
		"--access",
		"public"
	])).err ? (r("pnpm publish failed!"), 101) : 0 : (r("please set mono-dev option \"publish\": true"), 1));
}, U = (e) => {
	for (let t in e) {
		if (t !== "mono-dev") continue;
		let n = e[t];
		if (typeof n != "string") continue;
		let [r, i] = n.split("#", 2), a = r.toLowerCase();
		a.startsWith("github:") && a.endsWith("/mono-dev") && (e[t] = r + "#71aa97449bb60529f065da5f3bcb86127dc84c8e");
	}
}, W = {
	"install-cargo-extra-tools": "Install or upgrade extra tools needed for development using cargo onto the system",
	setup: "One-time setup for the project",
	install: "Install or sync project dependencies",
	clean: "Remove temporary outputs",
	upgrade: "Upgrade tools and/or dependencies",
	check: "Run linters to check the code",
	fix: "Fix style issues",
	build: "Build the project",
	"build-doc": "Build the documentation",
	doc: "Build the documentation",
	dev: "Start development server",
	"dev-doc": "Watch and serve documentation",
	"dev-app": "Watch and serve the app",
	test: "Run tests",
	release: "Publish a release",
	publish: "Publish a release"
};
function G() {
	return w("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter((e) => e === "Taskfile.yml" || e.endsWith("/Taskfile.yml"));
}
function K(e, t) {
	let n = t + 1;
	for (; n < e.length && !/^ {2}\S/.test(e[n]);) n++;
	return n;
}
function q(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	if (a === -1) return null;
	let o = K(r, a), s = r.slice(a + 1, o).map((e) => e.trim() === "" ? e : "  " + e), c = [
		r[a],
		...n ? [`    desc: ${n}`] : [],
		"    cmds:",
		...s
	];
	return r.splice(a, o - a, ...c), r.join("\n");
}
function J(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	return a === -1 ? null : (r.splice(a + 1, 0, `    desc: ${n}`), r.join("\n"));
}
function Y(e) {
	let n = g.readFileSync(e, "utf8"), r = D(n)?.tasks;
	if (!r || typeof r != "object") return !1;
	let i = n, a = !1;
	for (let [n, o] of Object.entries(r)) {
		if (!o || typeof o != "object" || o.internal || o.desc) continue;
		let r = W[n];
		if (r || (t(`${e}: unknown task "${n}" — add a desc manually`), a = !0), Array.isArray(o)) {
			let o = q(i, n, r ?? null);
			if (o === null) {
				t(`${e}: could not locate task "${n}" in file`), a = !0;
				continue;
			}
			m(`${e}: converted shorthand for "${n}"${r ? " and added desc" : ""}`), i = o;
		} else if (r) {
			let o = J(i, n, r);
			if (o === null) {
				t(`${e}: could not locate task "${n}" in file`), a = !0;
				continue;
			}
			m(`${e}: added desc for "${n}"`), i = o;
		}
	}
	return i !== n && g.writeFileSync(e, i, "utf8"), a;
}
var X = () => {
	let e = G();
	if (e.length === 0) return m("no Taskfile.yml files found"), 0;
	let t = !1;
	for (let n of e) Y(n) && (t = !0);
	return +!!t;
}, Z = async (e) => {
	let { packageJsonPath: t, rootDir: i, cacheDir: a } = n();
	P(a);
	let o = JSON.parse(g.readFileSync(t, "utf-8")), c = await A(o, t);
	if ("err" in c) return r("failed to config package: " + c.err), 1;
	await M(o);
	let l = _(a, i);
	return l || m("using vite config from project root directly"), +!!(l ? s(i, [
		"--config",
		l,
		...e
	]) : s(i, e)).err;
}, Q = async (e) => {
	e.length || ($(), process.exit(0));
	let [t, ...n] = e;
	switch (t) {
		case "help":
		case "--help":
		case "?":
		case "-h": return $(), process.exit(0);
		case "version": return console.log("mono-dev " + a()), process.exit(0);
		case "config": return process.exit(await B(n));
		case "check": return process.exit(await ee(n));
		case "build": return process.exit(await F());
		case "test": return process.exit(await Z(n));
		case "doc": return process.exit(await V(n));
		case "taskfile": return process.exit(X());
		case "publish":
			if (!n.includes("--skip-build")) {
				let e = await F();
				e && process.exit(e);
			}
			return process.exit(await H(n));
	}
	r("unknown command " + t), $(), process.exit(1);
}, $ = () => {
	console.log("mono-dev CLI\n  config           Generate typeck and eslint config, for language servers\n  check [-f]       Run typeck, prettier, eslint\n  build            Build library (for bundling app run vite directly)\n  test  ARGS...    Run test (with vitest)\n  doc   [--json]   Build documentation \n  taskfile         Fixup taskfiles\n  publish [-n]     Publish the package (-n for dry-run)\n  version          Print the version\n");
};
export { Q as main };
