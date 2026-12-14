import e from "node:fs";
import t from "node:fs/promises";
import n from "node:path";
import r from "node:url";
import i from "node:process";
import a from "node:child_process";
// \0rolldown/runtime.js
var o = Object.create, s = Object.defineProperty, c = Object.getOwnPropertyDescriptor, l = Object.getOwnPropertyNames, u = Object.getPrototypeOf, d = Object.prototype.hasOwnProperty, f = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), p = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of l(t)) !d.call(e, i) && i !== n && (r = c(t, i), s(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, m = (e, t, n) => (n = e == null ? {} : o(u(e)), p(t || !e || !e.__esModule || !d.call(e, "default") ? s(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), h = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof require < "u" ? require : e)[t] }) : e)(function(e) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
}), g = "_dts_", _ = "dist", v = import.meta.dirname, y = n.basename(v) === "dist" ? n.dirname(v) : n.dirname(n.dirname(v)), b = () => {
	let t = x(), r = n.dirname(t), i = n.join(r, "node_modules/.mono");
	return e.existsSync(i) || e.mkdirSync(i, { recursive: !0 }), {
		packageJsonPath: t,
		rootDir: r,
		cacheDir: i
	};
}, x = () => {
	let t = n.resolve("."), r = n.join(t, "package.json");
	for (; !e.existsSync(r);) {
		let e = n.dirname(t);
		if (!e || e === t) return "package.json";
		t = e, r = n.join(t, "package.json");
	}
	return n.resolve(r);
}, S = () => "0.5.10", C = (e, t) => t.filter((t) => w(e, t)), w = (e, t) => !!(e.dependencies && t in e.dependencies || e.devDependencies && t in e.devDependencies || e.peerDependencies && t in e.peerDependencies || e.optionalDependencies && t in e.optionalDependencies || e.bundledDependencies && t in e.bundledDependencies), T = "[mono]", E = (...e) => console.log(T, ...e), D = (...e) => console.warn("\x1B[33m[mono]", ...e, "\x1B[0m"), O = (...e) => console.error("\x1B[31m[mono]", ...e, "\x1B[0m"), k = (e) => e.split("\r").map((e) => e.trimEnd()).join("\n"), A = async (e, n) => {
	n = k(n);
	try {
		if (await t.readFile(e, "utf8") === n) return { val: !1 };
	} catch {}
	try {
		await t.writeFile(e, n);
	} catch (t) {
		return console.error(t), { err: `failed to write file: ${e}` };
	}
	return { val: !0 };
}, j = (e, t) => {
	if (typeof e == "string") return e;
	if (!e) return `${e}`;
	if (typeof e == "object") {
		if ("message" in e) return t ? `${e.message}` : j(e.message, !0);
		if ("toString" in e) {
			let n = e.toString();
			if (n !== "[object Object]") return t ? `${n}` : j(n, !0);
		}
		if ("msg" in e) return t ? `${e.msg}` : j(e.msg, !0);
		if ("code" in e) return t ? `${e.code}` : `error code: ${j(e.code, !0)}`;
	}
	return `${e}`;
}, M = () => H("vitest", "vitest/vitest.mjs", i.cwd(), i.argv.slice(2), { exit: !0 }), N = (e, t) => H("vitest", "vitest/vitest.mjs", e, t, {}), P = () => H("vite", "vite/bin/vite.js", i.cwd(), i.argv.slice(2), { exit: !0 }), F = (e, t) => H("vite", "vite/bin/vite.js", e, t, {}), I = (e, t) => H("oxlint", "oxlint/bin/oxlint", e, t, {}), L = (e, t) => H("eslint", "eslint/bin/eslint.js", e, t, {}), R = () => H("tsgo", "@typescript/native-preview/bin/tsgo", i.cwd(), i.argv.slice(2), { exit: !0 }), z = (e, t) => H("tsgo", "@typescript/native-preview/bin/tsgo", e, t, {}), B = () => W(V(), i.cwd(), i.argv.slice(2), { exit: !0 }), V = () => {
	let e = import.meta.resolve(`@oxlint-tsgolint/${i.platform}-${i.arch}/tsgolint${i.platform === "win32" ? ".exe" : ""}`);
	return r.fileURLToPath(e);
}, H = (t, r, a, o, s) => {
	let { exit: c = !1, isJs: l = !0 } = s, u = n.resolve(y, "..", r);
	return e.existsSync(u) || (u = n.join(y, "node_modules", r)), l ? W(i.execPath, a, [u, ...o], { binName: t }) : W(u, a, o, {
		exit: c,
		binName: t
	});
}, U = async (t, n, r) => {
	let a = t;
	if (i.platform === "win32" && !t.toLowerCase().endsWith(".exe") && (t += ".exe"), e.existsSync(t)) {
		let { default: e } = await import("./lib.js").then((e) => /* @__PURE__ */ m(e.default, 1));
		try {
			t = await e(t);
		} catch {
			if (i.platform === "win32") try {
				t = await e(a + ".cmd");
			} catch {
				return { err: `executable ${t} not found on the system!` };
			}
			else return { err: `executable ${t} not found on the system!` };
		}
	}
	return W(t, n, r, {});
}, W = (e, t, r, { exit: o = !1, binName: s }) => {
	if (s ||= n.basename(e), i.platform === "win32" && e.endsWith(".cmd")) {
		let n = a.spawnSync(`"${e}"`, r, {
			stdio: "inherit",
			cwd: t,
			shell: !0
		});
		return G(s, n, o);
	}
	{
		let n = a.spawnSync(e, r, {
			cwd: t,
			stdio: "inherit"
		});
		return G(s, n, o);
	}
}, G = (e, t, n = !1) => {
	if (t.error) {
		let e = `spawn failed: ${j(t.error)}`;
		if (n) throw Error(e);
		return { err: e };
	}
	return t.status ? (n && (i.exitCode = t.status), { err: `'${e}' exited with status: ${t.status}` }) : {};
};
export { k as C, h as E, D as S, f as T, b as _, R as a, O as b, P as c, j as d, _ as f, S as g, C as h, z as i, N as l, y as m, I as n, B as o, g as p, U as r, F as s, L as t, M as u, x as v, A as w, E as x, w as y };
