import e from "node:path";
import t from "node:fs";
import { C as n, S as r, _ as i, b as a, f as o, p as s, r as c, x as l } from "./util.js";
import { o as u } from "./project.js";
// src/cli/publish.ts
var d = async (d) => {
	let p = d.includes("-n") || d.includes("--dry-run"), { rootDir: m, packageJsonPath: h, cacheDir: g } = i();
	t.existsSync(g) || t.mkdirSync(g, { recursive: !0 });
	let _ = e.join(g, "pnpm-pack.temp.tgz");
	if ((await c("pnpm", m, [
		"pack",
		"--out",
		_
	])).err) return a("pnpm pack failed!"), 81;
	let v = e.join(g, "pnpm-pack.temp");
	if (t.existsSync(v) && t.rmSync(v, {
		recursive: !0,
		force: !0
	}), t.mkdirSync(v, { recursive: !0 }), (await c("tar", v, ["-xzf", "../pnpm-pack.temp.tgz"])).err) return a("tgz extract failed!"), 91;
	let y = e.join(v, "package", "package.json"), b = JSON.parse(t.readFileSync(y, "utf8")), x = JSON.parse(t.readFileSync(h, "utf8")), S = !!b["pistonight/mono-dev"]?.publish;
	delete b.private, delete b["pistonight/mono-dev"], delete b.devEngines;
	let C = u(m, x);
	if ("err" in C) return a("failed to parse exports: " + C.err), 1;
	if (b.exports) {
		if (typeof b.exports == "string") return a("failed to parse exports: 'exports' field must be an object"), 1;
		let e = x["pistonight/mono-dev"]?.compile || {};
		for (let { entryName: t, distPathRel: n, distDtsPathRel: r } of C.val.exports) {
			let i = t === "." ? "." : "./" + t;
			i in e || (b.exports[i] = {
				import: "./" + o + "/" + n,
				types: "./" + o + "/" + r
			});
		}
	}
	if (b.imports) for (let e in b.imports) {
		if (!e.startsWith("#")) continue;
		let t = b.imports[e];
		if (!t.startsWith("./src") || !t.match(/\.(c|m)?tsx?$/)) continue;
		let n = t.lastIndexOf("."), r = t.substring(2, n), i = "./" + o + "/" + s + "/" + r + ".d.ts";
		b.imports[e] = i;
	}
	let w = !0;
	if (b.files) {
		for (let e of b.files) if (e.startsWith("dist")) {
			r("not adding 'dist/**/*' to files since there are dist paths specified in original package.json"), w = !1;
			break;
		}
	}
	w && (l("adding 'dist/**/*' to files in package.json"), b.files ? b.files.push("dist/**/*") : b.files = ["dist/**/*"]), b.devDependencies && f(b.devDependencies), t.writeFileSync(y, n(JSON.stringify(b, void 0, 2)));
	let T = e.join(v, "package", "dist");
	t.existsSync(T) && t.rmSync(T, {
		recursive: !0,
		force: !0
	}), t.cpSync(e.join(m, "dist"), T, { recursive: !0 });
	let E = e.join(g, "pnpm-packed.tgz");
	return (await c("tar", g, [
		"-czf",
		"pnpm-packed.tgz",
		"-C",
		"pnpm-pack.temp",
		"package"
	])).err ? (a("tgz creation failed!"), 91) : (l("unpacked at: node_modules/.mono/pnpm-pack.temp/package"), l("packed at: " + E), p ? (l("dry-run, stopping"), 0) : S ? (await c("pnpm", m, [
		"publish",
		E,
		"--access",
		"public"
	])).err ? (a("pnpm publish failed!"), 101) : 0 : (a("please set mono-dev option \"publish\": true"), 1));
}, f = (e) => {
	for (let t in e) {
		if (t !== "mono-dev") continue;
		let n = e[t];
		if (typeof n != "string") continue;
		let [r, i] = n.split("#", 2), a = r.toLowerCase();
		a.startsWith("github:") && a.endsWith("/mono-dev") && (e[t] = r + "#8ec3c86f3f351ddeb70be5393babeeace943a453");
	}
};
export { d as runPublish };
