import { C as e, S as t, _ as n, b as r, d as i, f as a, g as o, i as s, l as c, m as l, n as u, p as d, r as f, s as p, t as m, w as h, x as g } from "../util.js";
import _ from "node:path";
import v from "node:fs";
import { o as y } from "../gen_vite.js";
import { a as b, i as x, n as S, o as C, r as w, s as T, t as E } from "../project.js";
import D from "node:fs/promises";
import O, { execSync as k } from "node:child_process";
import { Application as A } from "typedoc";
import { load as ee } from "typedoc-theme-oxide";
import { load as j } from "js-yaml";
// src/config/gen_eslint.ts
var M = (t) => {
	let n = _.join(t, "eslint.config.js");
	v.writeFileSync(n, e("import { configure } from \"mono-dev/eslint-config\"; export default configure();"));
}, N = async (e) => {
	let t = _.join(e, "oxlint.config.mts");
	return await h(t, "/* oxlint-disable */\nimport { configure } from \"mono-dev/oxlint-config\";\nexport default configure(import.meta.dirname);");
}, P = async (e, t) => {
	let n = F(e);
	return n.err ? n : await S(e, t);
}, F = (e) => e.private ? {} : { err: "'private' must be set to true to prevent accidental publishing; to pack for publishing please use mono publish" }, I = async (e, t) => {
	let n = [
		"*.yml",
		"*.yaml",
		"*.toml",
		"*.md",
		"*.html",
		"*.hbs",
		"tsconfig*.json",
		"eslint.config.js"
	], r = b(e, t);
	for (let e of r) e.includes("tsconfig") || e.includes("eslint.config.js") || n.push(e);
	return await h(_.join(t, ".prettierignore"), n.join("\n"));
}, L = async (e) => {
	let n = !1, r = /* @__PURE__ */ new Set(), i = [], a = [], o = [], s = /* @__PURE__ */ new Set(), c = e["pistonight/mono-dev"]?.nocheck;
	if (c) for (let e of c) e.startsWith("/") && !e.substring(1).includes("/") ? s.add(e.substring(1)) : e.includes("/") || s.add(e);
	let l = (await D.readdir(".")).map(async (e) => {
		let n = _.basename(e);
		if (s.has(n)) {
			o.push(e);
			return;
		}
		let c;
		try {
			c = await D.stat(e);
		} catch (n) {
			console.error(n), t(`cannot stat ${e}, skipping`);
			return;
		}
		if (c.isDirectory()) {
			let t = _.join(e, "env.d.ts");
			v.existsSync(t) ? i.push(e) : o.push(e);
		} else e !== "tsconfig.json" && e.startsWith("tsconfig.") && e.endsWith(".json") ? r.add(e) : e.match(/\.(c|m)?tsx?$/) && !e.startsWith("oxlint.config") && a.push(e);
	});
	await Promise.all(l);
	let u = new Set(r);
	a.length && u.delete("tsconfig._.json"), i.forEach((e) => {
		u.delete(`tsconfig.${e}.json`), u.delete(`tsconfig.${e}__${d}.json`);
	});
	let f = i.map(async (e) => {
		let t = `tsconfig.${e}.json`, r = {
			compilerOptions: {
				...R.compilerOptions,
				tsBuildInfoFile: `node_modules/.mono/tsconfig.${e}.tsbuildinfo`,
				rootDir: "."
			},
			include: [e]
		}, i = await h(t, T(r) || "");
		return i.err ? i : (i.val && (n = !0), {});
	});
	u.size && (n = !0);
	let p = (async () => {
		for (let e of u) g(`removing ${e}`), await D.unlink(e);
	})();
	if (a.length) {
		let e = {
			compilerOptions: {
				...R.compilerOptions,
				tsBuildInfoFile: "node_modules/.mono/tsconfig._.tsbuildinfo",
				rootDir: "."
			},
			include: a
		}, t = await h("tsconfig._.json", T(e) || "");
		if (t.err) return t;
		t.val && (n = !0);
	}
	let m = a.length + i.length;
	await p;
	let y = await Promise.all(f);
	for (let e of y) if (e.err) return e;
	if (m) {
		let e = i.map((e) => ({ path: `./tsconfig.${e}.json` }));
		a.length && e.push({ path: "./tsconfig._.json" });
		let t = await h("tsconfig.json", T({
			compilerOptions: {},
			files: [],
			references: e
		}) || "");
		if (t.err) return t;
		t.val && (n = !0);
	} else v.existsSync("tsconfig.json") && (n = !0, g("removing tsconfig.json"), await D.unlink("tsconfig.json"));
	return { val: {
		changed: n,
		projectCount: m,
		nonTsDirectories: o
	} };
}, R = { compilerOptions: {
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
} }, z = (e) => {
	let n = o();
	if (n) {
		if (!v.existsSync(e)) v.mkdirSync(e, { recursive: !0 }), v.writeFileSync(`${e}/version`, n);
		else {
			let r = !1;
			try {
				let t = v.readFileSync(`${e}/version`, "utf-8").trim();
				t !== n && (g(`cleaning cache because of version update: ${t} -> ${n}`), r = !0);
			} catch {
				r = !0;
			}
			if (r) {
				v.rmSync(e, {
					recursive: !0,
					force: !0
				}), v.mkdirSync(e, { recursive: !0 });
				try {
					v.writeFileSync(`${e}/version`, n);
				} catch {
					t("failed to write version file, will retry next time");
				}
			}
		}
	}
}, B = async () => {
	let { packageJsonPath: i, rootDir: o, cacheDir: c } = n();
	z(c);
	let l = JSON.parse(v.readFileSync(i, "utf-8")), u = l["pistonight/mono-dev"] || {};
	if (!u.lib) return r("package.json mono dev option 'lib' must be true or \"node\" to build library"), 1;
	let f = await P(l, i);
	if ("err" in f) return r("failed to config package: " + f.err), 1;
	await L(l);
	let m = C(o, l, !0);
	if ("err" in m) return r("failed to parse exports: " + m.err), 1;
	let h = y(c, o);
	h || g("using vite config from project root directly");
	let b = _.join(o, "tsconfig.src.json"), x = JSON.parse(v.readFileSync(b, "utf-8")), S = `${c}/tsconfig.src__${d}.tsbuildinfo`;
	v.existsSync(S) && v.unlinkSync(S);
	let w = u.nodts, E = _.join(o, "tsconfig.src__" + d + ".json");
	if (!w) {
		x.compilerOptions.tsBuildInfoFile = S, x.compilerOptions.noEmit = !1, x.compilerOptions.outDir = _.join(a, d);
		let t = "sourcemap" in u ? !!u.sourcemap : !0;
		x.compilerOptions.declarationMap = t, x.exclude = [
			"**/*.test.ts",
			"**/*.test.mts",
			"**/*.test.cts",
			"**/*.test.tsx"
		], v.writeFileSync(E, e(T(x) || ""));
	}
	let D = h ? p(o, [
		"build",
		"--config",
		h
	]) : p(o, ["build"]);
	if ("err" in D) return r("bundle with vite failed: " + D.err), 21;
	if (w) t("skipping dts since nodts is true");
	else {
		let e = Date.now(), t = s(o, ["-p", E]);
		if ("err" in t) return r("dts generation with tsc failed: " + t.err), 31;
		let n = Math.floor(Date.now() - e);
		g(`dts generated (${n}ms)`);
	}
	return 0;
}, V = async (e) => {
	let { packageJsonPath: a, rootDir: o, cacheDir: s } = n();
	z(s);
	let c = JSON.parse(v.readFileSync(a, "utf-8")), l = c["pistonight/mono-dev"]?.oxlint, u = e.includes("--fix") || e.includes("-f"), d = e.includes("--config-only"), f = F(c);
	if (f.err) return r("failed to validate package: " + f.err), 1;
	let p = (async () => {
		let e = Date.now(), t = (async () => {
			try {
				let e = await w(c, a);
				return e.val ? { val: E(e.val, c) } : e;
			} catch (e) {
				return console.error(e), { err: i(e) };
			}
		})(), n = (async () => {
			try {
				let e = await L(c);
				if (!e.val) return e;
				let t = e.val, n = t.changed;
				if (t.projectCount) {
					if (l) {
						let e = await N(o);
						if (e.err) return e;
						e.val && (n = !0);
					} else {
						try {
							M(o);
						} catch (e) {
							return { err: i(e) };
						}
						n = !0;
					}
				}
				return t.changed = n, { val: t };
			} catch (e) {
				return console.error(e), { err: i(e) };
			}
		})(), s = (async () => {
			try {
				return await I(c, o);
			} catch (e) {
				return console.error(e), { err: i(e) };
			}
		})(), [u, d, f] = await Promise.all([
			t,
			n,
			s
		]), p = !0;
		u.val || (r("failed to generate subpath: " + u.err), p = !1), d.err && (r("failed to generate ts/lint config: " + d.err), p = !1), f.err && (r("failed to generate fmt config: " + d.err), p = !1);
		let m = Math.floor(Date.now() - e);
		if (!p) return {
			ok: !1,
			changed: !0,
			subpath: {},
			configTime: m
		};
		let h = u.val, g = d.val, _ = f.val;
		return {
			ok: !0,
			changed: !h.isUpToDate || g.changed || _,
			subpath: h,
			tsConfig: g,
			configTime: m
		};
	})(), m, h = async (e) => {
		if (!m) {
			let t = Date.now(), n = await p;
			if (m = n, n.ok) {
				let e = await x(n.subpath, c, a);
				e.err && (r(`failed to update subpath imports: ${e.err}`), m = {
					ok: !1,
					changed: !0,
					subpath: {},
					configTime: n.configTime
				});
			}
			if (e) {
				let e = Math.floor(Date.now() - t);
				g(`config done (${e}ms; user ${n.configTime}ms)`);
			}
		}
		return m.ok ? m.changed ? "changed" : "ok" : "error";
	}, _ = () => {
		try {
			if (!H(o)) return 31;
			if (u) {
				if (!G(o, s, u)) return 51;
				if (l) {
					if (!W(o, u)) return 41;
				} else if (!U(o, s, u)) return 41;
			} else {
				if (l) {
					if (!W(o, u)) return 41;
				} else if (!U(o, s, u)) return 41;
				if (!G(o, s, u)) return 51;
			}
		} catch (e) {
			return console.error(e), r(`execution error: ${i(e)}`), 71;
		}
		return 0;
	}, y = d ? 0 : _(), b = await h(y === 0);
	return b === "ok" ? y : b === "error" ? (r("there were config errors; run `pnpm exec mono config` to only run the config stage!"), 21) : d ? 0 : (t("config changed, automatically rerunning the check!"), _());
}, H = (e) => {
	let t = Date.now();
	if ("err" in s(e, ["--build", "--pretty"])) return r("typeck failed!"), !1;
	let n = Math.floor(Date.now() - t);
	return g(`typeck passed (${n}ms)`), !0;
}, U = (e, t, n) => {
	let i = [
		".",
		"--color",
		"--report-unused-disable-directives",
		"--max-warnings=0",
		"--cache",
		"--cache-location",
		_.join(t, ".eslint-cache")
	];
	n && i.push("--fix");
	let a = Date.now();
	if ("err" in m(e, i)) return r("eslint failed!"), !1;
	let o = Math.floor(Date.now() - a);
	return g(`eslint passed (${o}ms)`), !0;
}, W = (e, t) => {
	let n = [
		".",
		"--report-unused-disable-directives",
		"--deny-warnings"
	];
	t && n.push("--fix");
	let i = Date.now();
	if ("err" in u(e, n)) return r("oxlint failed!"), !1;
	let a = Math.floor(Date.now() - i);
	return g(`oxlint passed (${a}ms)`), !0;
}, G = (e, t, n) => {
	let i = _.join(e, ".prettierignore"), a = _.join(t, ".prettier-cache"), o = _.join(l, "bin", "prettier-wrapper.js"), s = Date.now(), c = O.spawnSync(process.argv[0], [
		o,
		i,
		a,
		n ? "-f" : "-c"
	], {
		cwd: e,
		stdio: "pipe"
	});
	if (c.error) return r("failed to spawn prettier: " + c.error), !1;
	if (c.status) {
		let e = c.stderr.toString("utf-8").trim();
		return console.warn(e.split("\n").map((e) => (e.startsWith("[warn]") && (e = e.substring(6)), e.replace("Run Prettier with --write to fix.", "").trimEnd())).join("\n")), r("prettier failed!"), !1;
	}
	let u = Math.floor(Date.now() - s);
	return g(`prettier passed (${u}ms)`), !0;
}, K = async (e) => {
	let t = e.includes("--json"), { packageJsonPath: i, rootDir: a, cacheDir: o } = n();
	z(o);
	let s = JSON.parse(v.readFileSync(i, "utf-8")), c = await P(s, i);
	if ("err" in c) return r("failed to config package: " + c.err), 1;
	let l = await L(s);
	if ("err" in l) return r("failed to config typescript: " + l.err), 1;
	if (!l.val.projectCount) return r("no typescript directory, cannot generate doc"), 1;
	let u = C(a, s, !0);
	if ("err" in u) return r("failed to parse exports: " + u.err), 1;
	let { exports: d } = u.val;
	if (!d.length) return r("exports are empty, cannot generate doc"), 1;
	let f = _.join(a, "tsconfig.src.json"), p = {
		entryPoints: d.map(({ sourcePathAbs: e }) => e),
		entryPointStrategy: "resolve",
		out: _.join(a, t ? "docs.json" : "docs"),
		theme: "oxide",
		plugin: [ee],
		tsconfig: f,
		highlightLanguages: [
			"typescript",
			"css",
			"rust",
			"bash",
			"tsx"
		]
	}, m = await A.bootstrapWithPlugins(p), h = await m.convert();
	return h ? (t ? await m.generateJson(h, p.out) : await m.generateDocs(h, p.out), 0) : (r("failed to process project with typedoc"), 61);
}, q = async (i) => {
	let o = i.includes("-n") || i.includes("--dry-run"), { rootDir: s, packageJsonPath: c, cacheDir: l } = n();
	v.existsSync(l) || v.mkdirSync(l, { recursive: !0 });
	let u = _.join(l, "pnpm-pack.temp.tgz");
	if ((await f("pnpm", s, [
		"pack",
		"--out",
		u
	])).err) return r("pnpm pack failed!"), 81;
	let p = _.join(l, "pnpm-pack.temp");
	if (v.existsSync(p) && v.rmSync(p, {
		recursive: !0,
		force: !0
	}), v.mkdirSync(p, { recursive: !0 }), (await f("tar", p, ["-xzf", "../pnpm-pack.temp.tgz"])).err) return r("tgz extract failed!"), 91;
	let m = _.join(p, "package", "package.json"), h = JSON.parse(v.readFileSync(m, "utf8")), y = JSON.parse(v.readFileSync(c, "utf8")), b = !!h["pistonight/mono-dev"]?.publish;
	delete h.private, delete h["pistonight/mono-dev"], delete h.devEngines;
	let x = C(s, y);
	if ("err" in x) return r("failed to parse exports: " + x.err), 1;
	if (h.exports) {
		if (typeof h.exports == "string") return r("failed to parse exports: 'exports' field must be an object"), 1;
		let e = y["pistonight/mono-dev"]?.compile || {};
		for (let { entryName: t, distPathRel: n, distDtsPathRel: r } of x.val.exports) {
			let i = t === "." ? "." : "./" + t;
			i in e || (h.exports[i] = {
				import: "./" + a + "/" + n,
				types: "./" + a + "/" + r
			});
		}
	}
	if (h.imports) for (let e in h.imports) {
		if (!e.startsWith("#")) continue;
		let t = h.imports[e];
		if (!t.startsWith("./src") || !t.match(/\.(c|m)?tsx?$/)) continue;
		let n = t.lastIndexOf("."), r = t.substring(2, n), i = "./" + a + "/" + d + "/" + r + ".d.ts";
		h.imports[e] = i;
	}
	let S = !0;
	if (h.files) {
		for (let e of h.files) if (e.startsWith("dist")) {
			t("not adding 'dist/**/*' to files since there are dist paths specified in original package.json"), S = !1;
			break;
		}
	}
	S && (g("adding 'dist/**/*' to files in package.json"), h.files ? h.files.push("dist/**/*") : h.files = ["dist/**/*"]), h.devDependencies && J(h.devDependencies), v.writeFileSync(m, e(JSON.stringify(h, void 0, 2)));
	let w = _.join(p, "package", "dist");
	v.existsSync(w) && v.rmSync(w, {
		recursive: !0,
		force: !0
	}), v.cpSync(_.join(s, "dist"), w, { recursive: !0 });
	let T = _.join(l, "pnpm-packed.tgz");
	return (await f("tar", l, [
		"-czf",
		"pnpm-packed.tgz",
		"-C",
		"pnpm-pack.temp",
		"package"
	])).err ? (r("tgz creation failed!"), 91) : (g("unpacked at: node_modules/.mono/pnpm-pack.temp/package"), g("packed at: " + T), o ? (g("dry-run, stopping"), 0) : b ? (await f("pnpm", s, [
		"publish",
		T,
		"--access",
		"public"
	])).err ? (r("pnpm publish failed!"), 101) : 0 : (r("please set mono-dev option \"publish\": true"), 1));
}, J = (e) => {
	for (let t in e) {
		if (t !== "mono-dev") continue;
		let n = e[t];
		if (typeof n != "string") continue;
		let [r, i] = n.split("#", 2), a = r.toLowerCase();
		a.startsWith("github:") && a.endsWith("/mono-dev") && (e[t] = r + "#f2af0ffe9473187ab1791b14b0f8a3a0a08e50ef");
	}
}, Y = {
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
function X() {
	return k("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter((e) => e === "Taskfile.yml" || e.endsWith("/Taskfile.yml"));
}
function Z(e, t) {
	let n = t + 1;
	for (; n < e.length && !/^ {2}\S/.test(e[n]);) n++;
	return n;
}
function Q(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	if (a === -1) return null;
	let o = Z(r, a), s = r.slice(a + 1, o).map((e) => e.trim() === "" ? e : "  " + e), c = [
		r[a],
		...n ? [`    desc: ${n}`] : [],
		"    cmds:",
		...s
	];
	return r.splice(a, o - a, ...c), r.join("\n");
}
function te(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	return a === -1 ? null : (r.splice(a + 1, 0, `    desc: ${n}`), r.join("\n"));
}
function ne(e) {
	let n = v.readFileSync(e, "utf8"), r = j(n)?.tasks;
	if (!r || typeof r != "object") return !1;
	let i = n, a = !1;
	for (let [n, o] of Object.entries(r)) {
		if (!o || typeof o != "object" || o.internal || o.desc) continue;
		let r = Y[n];
		if (r || (t(`${e}: unknown task "${n}" — add a desc manually`), a = !0), Array.isArray(o)) {
			let o = Q(i, n, r ?? null);
			if (o === null) {
				t(`${e}: could not locate task "${n}" in file`), a = !0;
				continue;
			}
			g(`${e}: converted shorthand for "${n}"${r ? " and added desc" : ""}`), i = o;
		} else if (r) {
			let o = te(i, n, r);
			if (o === null) {
				t(`${e}: could not locate task "${n}" in file`), a = !0;
				continue;
			}
			g(`${e}: added desc for "${n}"`), i = o;
		}
	}
	return i !== n && v.writeFileSync(e, i, "utf8"), a;
}
var re = () => {
	let e = X();
	if (e.length === 0) return g("no Taskfile.yml files found"), 0;
	let t = !1;
	for (let n of e) ne(n) && (t = !0);
	return +!!t;
}, ie = async (e) => {
	let { packageJsonPath: t, rootDir: i, cacheDir: a } = n();
	z(a);
	let o = JSON.parse(v.readFileSync(t, "utf-8")), s = await P(o, t);
	if ("err" in s) return r("failed to config package: " + s.err), 1;
	await L(o);
	let l = y(a, i);
	return l || g("using vite config from project root directly"), +!!(l ? c(i, [
		"--config",
		l,
		...e
	]) : c(i, e)).err;
}, ae = async (e) => {
	e.length || ($(), process.exit(0));
	let [t, ...n] = e;
	switch (t) {
		case "help":
		case "--help":
		case "?":
		case "-h": return $(), process.exit(0);
		case "version": return console.log("mono-dev " + o()), process.exit(0);
		case "config": return process.exit(await V(["--config-only"]));
		case "check": return process.exit(await V(n));
		case "build": return process.exit(await B());
		case "test": return process.exit(await ie(n));
		case "doc": return process.exit(await K(n));
		case "taskfile": return process.exit(re());
		case "publish":
			if (!n.includes("--skip-build")) {
				let e = await B();
				e && process.exit(e);
			}
			return process.exit(await q(n));
	}
	r("unknown command " + t), $(), process.exit(1);
}, $ = () => {
	console.log("mono-dev CLI\n  config           Generate typeck and eslint config, for language servers\n  check [-f]       Run typeck, prettier, eslint\n  build            Build library (for bundling app run vite directly)\n  test  ARGS...    Run test (with vitest)\n  doc   [--json]   Build documentation \n  taskfile         Fixup taskfiles\n  publish [-n]     Publish the package (-n for dry-run)\n  version          Print the version\n");
};
export { ae as main };
