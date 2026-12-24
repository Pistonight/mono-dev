import e from "node:path";
import t from "node:fs";
import { S as n, b as r, d as i, f as a, g as o, n as s, x as c, y as l } from "./util.js";
import { o as u } from "./project.js";
// src/cli/publish.ts
var d = async (d) => {
	let p = d.includes("-n") || d.includes("--dry-run"), { rootDir: m, packageJsonPath: h, cacheDir: g } = o();
	t.existsSync(g) || t.mkdirSync(g, { recursive: !0 });
	let _ = e.join(g, "pnpm-pack.temp.tgz");
	if ((await s("pnpm", m, [
		"pack",
		"--out",
		_
	])).err) return l("pnpm pack failed!"), 81;
	let v = e.join(g, "pnpm-pack.temp");
	if (t.existsSync(v) && t.rmSync(v, {
		recursive: !0,
		force: !0
	}), t.mkdirSync(v, { recursive: !0 }), (await s("tar", v, ["-xzf", "../pnpm-pack.temp.tgz"])).err) return l("tgz extract failed!"), 91;
	let y = e.join(v, "package", "package.json"), b = JSON.parse(t.readFileSync(y, "utf8")), x = JSON.parse(t.readFileSync(h, "utf8")), S = !!b["pistonight/mono-dev"]?.publish;
	delete b.private, delete b["pistonight/mono-dev"], delete b.devEngines;
	let C = u(m, x);
	if ("err" in C) return l("failed to parse exports: " + C.err), 1;
	if (b.exports) {
		if (typeof b.exports == "string") return l("failed to parse exports: 'exports' field must be an object"), 1;
		let e = x["pistonight/mono-dev"]?.compile || {};
		for (let { entryName: t, distPathRel: n, distDtsPathRel: r } of C.val.exports) {
			let a = t === "." ? "." : "./" + t;
			a in e || (b.exports[a] = {
				import: "./" + i + "/" + n,
				types: "./" + i + "/" + r
			});
		}
	}
	if (b.imports) for (let e in b.imports) {
		if (!e.startsWith("#")) continue;
		let t = b.imports[e];
		if (!t.startsWith("./src") || !t.match(/\.(c|m)?tsx?$/)) continue;
		let n = t.lastIndexOf("."), r = t.substring(2, n), o = "./" + i + "/" + a + "/" + r + ".d.ts";
		b.imports[e] = o;
	}
	let w = !0;
	if (b.files) {
		for (let e of b.files) if (e.startsWith("dist")) {
			c("not adding 'dist/**/*' to files since there are dist paths specified in original package.json"), w = !1;
			break;
		}
	}
	w && (r("adding 'dist/**/*' to files in package.json"), b.files ? b.files.push("dist/**/*") : b.files = ["dist/**/*"]), b.devDependencies && f(b.devDependencies), t.writeFileSync(y, n(JSON.stringify(b, void 0, 2)));
	let T = e.join(v, "package", "dist");
	t.existsSync(T) && t.rmSync(T, {
		recursive: !0,
		force: !0
	}), t.cpSync(e.join(m, "dist"), T, { recursive: !0 });
	let E = e.join(g, "pnpm-packed.tgz");
	return (await s("tar", g, [
		"-czf",
		"pnpm-packed.tgz",
		"-C",
		"pnpm-pack.temp",
		"package"
	])).err ? (l("tgz creation failed!"), 91) : (r("unpacked at: node_modules/.mono/pnpm-pack.temp/package"), r("packed at: " + E), p ? (r("dry-run, stopping"), 0) : S ? (await s("pnpm", m, [
		"publish",
		E,
		"--access",
		"public"
	])).err ? (l("pnpm publish failed!"), 101) : 0 : (l("please set mono-dev option \"publish\": true"), 1));
}, f = (e) => {
	for (let t in e) {
		if (t !== "mono-dev") continue;
		let n = e[t];
		if (typeof n != "string") continue;
		let [r, i] = n.split("#", 2), a = r.toLowerCase();
		a.startsWith("github:") && a.endsWith("/mono-dev") && (e[t] = r + "#5ee560321be9c78837afce1adc2db6637993fef3");
	}
};
export { d as runPublish };
