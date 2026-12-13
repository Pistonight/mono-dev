import e from "node:path";
import t from "node:fs";
import { C as n, S as r, b as i, f as a, p as o, x as s } from "./util.js";
import c from "node:fs/promises";
// src/util/json.ts
var l = 4, u = (e) => d(e, 0), d = (e, t) => {
	if (e == null) return "null";
	switch (typeof e) {
		case "string":
		case "number":
		case "boolean": return JSON.stringify(e);
		case "object":
			if (Array.isArray(e)) {
				if (e.length === 0) return "[]";
				if (e.length === 1) {
					let n = d(e[0], t);
					return n === void 0 ? "[]" : `[ ${n} ]`;
				}
				let n = "[\n", r = !1, i = " ".repeat(t);
				for (let a = 0; a < e.length; a++) {
					let o = d(e[a], t + l);
					o !== void 0 && (r && (n += ",\n"), r = !0, n += i, n += " ".repeat(l), n += o);
				}
				return n += "\n", n += i, n += "]", n;
			}
			break;
		default: return;
	}
	let n = Object.keys(e).sort();
	if (n.length === 0) return "{}";
	let r = "{\n", i = " ".repeat(t), a = !1;
	for (let o = 0; o < n.length; o++) {
		let s = d(e[n[o]], t + l);
		s !== void 0 && (a && (r += ",\n"), a = !0, r += i, r += " ".repeat(l), r += JSON.stringify(n[o]), r += ": ", r += s);
	}
	return r += "\n", r += i, r += "}", r;
}, f = (n, c, l = !1) => {
	if (!c.exports) return { val: { exports: [] } };
	if (typeof c.exports == "string") return { err: "'exports' must be the object form in order for types to be respected" };
	if (c.types) return { err: "'types' field must not be specified in package.json; use exports.<entry>.types" };
	let u = c.exports, d = new Set(c["pistonight/mono-dev"]?.nocompile || []), f = c["pistonight/mono-dev"]?.compile || {}, p = "./src/", m = [];
	for (let c in u) {
		if (d.has(c)) {
			l && r(`skipping nocompile export '${c}'`);
			continue;
		}
		let h = c;
		if (c !== ".") {
			if (!c.startsWith("./")) return { err: "entry name subpath must start with './'" };
			if (h = c.substring(2), h.includes("/")) return { err: "too avoid over-complicated export paths, entry name cannot contain '/' other than the initial './'" };
			if (h.includes(".")) return { err: "entry name cannot contain '.' other than the initial './'" };
		}
		let g = u[c];
		if (typeof g != "string") {
			let r = g.import;
			if (!r) return { err: `object-type 'exports' must be have an 'import' (for entry point '${c}')` };
			if (!r.startsWith("./dist/") || !r.endsWith(".js")) return { err: `object-type 'exports' .import must start with ./${a}/ and end with .js (for entry point '${c}')` };
			let i = "./" + a + "/" + o + "/src" + r.substring(a.length + 2, r.length - 3) + ".d.ts", u = g.types;
			if (u !== i) return { err: `object-type 'exports' .import=${r} must be have .types=${i} (for entry point '${c}')` };
			let d = f[c];
			if (!d) return { err: `object-type 'exports' must have the source specified in mono-dev 'compile' option (for entry point '${c}')` };
			let p = e.join(n, d);
			if (!t.existsSync(p)) return { err: `couldn't find extra compile source ${d} (for entry point '${c}')` };
			l && s(`configured compile entry "${c}": ${d}`), m.push({
				entryName: h,
				sourcePathAbs: p,
				distPathRel: r.substring(a.length + 3),
				distDtsPathRel: u.substring(a.length + 3)
			});
			continue;
		}
		if (c.includes(" ")) return { err: `entry name must not contain space: '${c}'` };
		if (c === "index") return { err: "entry name must not be \"index\", use \".\" instead" };
		if (c === "_dts_") return { err: `entry name must not be "${o}"` };
		if (g.endsWith(".d.ts")) {
			l && r(`skipping raw .d.ts export '${c}'`);
			continue;
		}
		if (!g.match(/\.(c|m)?tsx?$/)) {
			l && r(`skipping non-typescript export '${c}'`);
			continue;
		}
		if (!g.startsWith(p)) return { err: `compiled export path must start with '${p}' (for entry point '${c}')` };
		let _ = g.substring(6), v = e.join(n, g);
		if (!t.existsSync(v)) return { err: `couldn't find compiled export source ${g} (for entry point '${c}')` };
		l && s(`auto-configured entry "${c}": ${g}`);
		let y = _.lastIndexOf(".");
		y === -1 && (i("unexpected: failed to get inSrcPath extension"), process.exit(1));
		let b = _.substring(0, y) + ".js", x = o + "/src/" + _.substring(0, y) + ".d.ts";
		m.push({
			entryName: h,
			sourcePathAbs: v,
			distPathRel: b,
			distDtsPathRel: x
		});
	}
	return m.length ? { val: { exports: m } } : { val: { exports: [] } };
}, p = (n, r) => {
	let i;
	try {
		i = t.readFileSync(e.join(r, ".gitignore"), "utf-8").split("\n").map((e) => e.trim()).filter(Boolean);
	} catch {
		i = [];
	}
	let a = n["pistonight/mono-dev"]?.nocheck;
	return a && i.push(...a), i;
}, m = async (e, t) => {
	let n = await h(e, t);
	return n.val ? await v(_(n.val, e), e, t) : n;
}, h = async (t, n) => {
	let r = t["pistonight/mono-dev"] || {};
	if ("importmap" in r && r.importmap === !1) return { val: {
		enabled: !1,
		importMap: {}
	} };
	let i = await g(e.dirname(e.resolve(n)));
	return i.val ? { val: {
		enabled: !0,
		importMap: i.val
	} } : i;
}, g = async (n) => {
	let r = [], i = e.join(n, "src"), a = (e) => e.replace(/[\\/]+$/, "");
	try {
		let e = await c.readdir(i);
		for (let n of e) {
			let e = `${i}/${n}`;
			t.statSync(e).isDirectory() && r.push([a(e), a(`src/${n}`)]);
		}
	} catch {}
	let o = {}, s = /* @__PURE__ */ RegExp("^src/");
	for (; r.length;) {
		let e = r.pop();
		if (!e) break;
		let [n, i] = e;
		try {
			let e = await c.readdir(n), l = [];
			for (let r of e) {
				let e = `${n}/${r}`;
				if (r.match(/index\.(c|m)?tsx?$/)) {
					o[i.replace(s, "#")] = `./${i}/${r}`, l = [];
					break;
				}
				t.statSync(e).isDirectory() && l.push([a(e), a(`${i}/${r}`)]);
			}
			r.push(...l);
		} catch {}
	}
	return { val: o };
}, _ = (e, t) => {
	if (!e.enabled) return {
		enabled: !1,
		isUpToDate: !0,
		importMap: {}
	};
	let n = d(e.importMap, 4);
	return t.imports && d(t.imports, 4) === n ? {
		enabled: !0,
		isUpToDate: !0,
		importMap: e.importMap
	} : {
		enabled: !0,
		isUpToDate: !1,
		importMap: e.importMap
	};
}, v = async (e, t, i) => {
	if (!e.enabled) return r("auto subpath import mapping is disabled"), {};
	if (e.isUpToDate) return {};
	let a = d(e.importMap, 4), o = (await c.readFile(i, "utf-8")).trim(), s = o.split("\n").map((e) => e.trimEnd()), l, f, p;
	if (l = s.indexOf("    \"imports\": {"), l !== -1) {
		if (f = s.indexOf("    },", l + 1), f === -1) {
			if (f = s.indexOf("    }", l + 1), f === -1) return { err: "failed to edit 'imports' in package.json: cannot find end of 'imports' field. Please delete the field manually and retry" };
			p = !0;
		} else p = !1;
	} else l = s.indexOf("    \"imports\": {}"), l === -1 ? (l = s.indexOf("    \"imports\": {},"), l === -1 ? (l = f = -1, p = !1) : (f = l, p = !1)) : (f = l, p = !0);
	if (l === -1 && "imports" in t) return { err: "failed to edit 'imports' in package.json: cannot locate 'imports' field. Please delete the field manually and retry" };
	let m;
	if (l !== -1) {
		let t = p ? "" : ",";
		e ? s.splice(l, f - l + 1, `    "imports": ${a}${t}`) : s.splice(l, f - l + 1), m = n(s.join("\n"));
	} else if (e) {
		let e = o.endsWith("}") ? o.substring(0, o.length - 1) : o;
		m = n(e.trimEnd() + `,\n    "imports": ${a}\n}`);
	} else return {};
	let h = { ...t };
	e ? h.imports = e.importMap : delete h.imports;
	let g = n(u(h) || "");
	try {
		let e = n(u(JSON.parse(m)) || "");
		if (g !== e) return console.log({
			expectedContent: g,
			actualContent: e
		}), { err: "failed to edit 'imports' in package.json: failed to edit 'imports'. Please delete the field manually and retry" };
	} catch {
		return { err: "failed to edit 'imports' in package.json: failed to edit 'imports': content is not valid JSON after editing. Please delete the field manually and retry" };
	}
	return await c.writeFile(i, m), e ? t.imports = e.importMap : delete t.imports, r("updated subpath import mapping"), {};
};
export { p as a, v as i, m as n, f as o, h as r, u as s, _ as t };
