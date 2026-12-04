import e from "node:fs";
import t from "node:path";
import n from "node:url";
import r from "node:process";
import i from "node:child_process";
// \0rolldown/runtime.js
var a = Object.create, o = Object.defineProperty, s = Object.getOwnPropertyDescriptor, c = Object.getOwnPropertyNames, l = Object.getPrototypeOf, u = Object.prototype.hasOwnProperty, d = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), f = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of c(t)) !u.call(e, i) && i !== n && (r = s(t, i), o(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, p = (e, t, n) => (n = e == null ? {} : a(l(e)), f(t || !e || !e.__esModule || !u.call(e, "default") ? o(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), m = /* @__PURE__ */ ((e) => typeof require < "u" ? require : typeof Proxy < "u" ? new Proxy(e, { get: (e, t) => (typeof require < "u" ? require : e)[t] }) : e)(function(e) {
	if (typeof require < "u") return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + e + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
}), h = "_dts_", g = "dist", _ = import.meta.dirname, v = t.basename(_) === "dist" ? t.dirname(_) : t.dirname(t.dirname(_)), y = () => {
	let n = b(), r = t.dirname(n), i = t.join(r, "node_modules/.mono");
	return e.existsSync(i) || e.mkdirSync(i, { recursive: !0 }), {
		packageJsonPath: n,
		rootDir: r,
		cacheDir: i
	};
}, b = () => {
	let n = t.resolve("."), r = t.join(n, "package.json");
	for (; !e.existsSync(r);) {
		let e = t.dirname(n);
		if (!e || e === n) return "package.json";
		n = e, r = t.join(n, "package.json");
	}
	return t.resolve(r);
}, x = () => "0.5.3", S = (e, t) => t.filter((t) => C(e, t)), C = (e, t) => !!(e.dependencies && t in e.dependencies || e.devDependencies && t in e.devDependencies || e.peerDependencies && t in e.peerDependencies || e.optionalDependencies && t in e.optionalDependencies || e.bundledDependencies && t in e.bundledDependencies), w = "[mono]", T = (...e) => console.log(w, ...e), E = (...e) => console.warn("\x1B[33m[mono]", ...e, "\x1B[0m"), D = (...e) => console.error("\x1B[31m[mono]", ...e, "\x1B[0m"), O = (e) => e.split("\r").map((e) => e.trimEnd()).join("\n"), k = (e, t) => {
	if (typeof e == "string") return e;
	if (!e) return `${e}`;
	if (typeof e == "object") {
		if ("message" in e) return t ? `${e.message}` : k(e.message, !0);
		if ("toString" in e) {
			let n = e.toString();
			if (n !== "[object Object]") return t ? `${n}` : k(n, !0);
		}
		if ("msg" in e) return t ? `${e.msg}` : k(e.msg, !0);
		if ("code" in e) return t ? `${e.code}` : `error code: ${k(e.code, !0)}`;
	}
	return `${e}`;
}, A = () => B("vitest", "vitest/vitest.mjs", r.cwd(), r.argv.slice(2), { exit: !0 }), j = (e, t) => B("vitest", "vitest/vitest.mjs", e, t, {}), M = () => B("vite", "vite/bin/vite.js", r.cwd(), r.argv.slice(2), { exit: !0 }), N = (e, t) => B("vite", "vite/bin/vite.js", e, t, {}), P = (e, t) => B("oxlint", "oxlint/bin/oxlint", e, t, {}), F = (e, t) => B("eslint", "eslint/bin/eslint.js", e, t, {}), I = () => B("tsgo", "@typescript/native-preview/bin/tsgo", r.cwd(), r.argv.slice(2), { exit: !0 }), L = (e, t) => B("tsgo", "@typescript/native-preview/bin/tsgo", e, t, {}), R = () => H(z(), r.cwd(), r.argv.slice(2), { exit: !0 }), z = () => {
	let e = import.meta.resolve(`@oxlint-tsgolint/${r.platform}-${r.arch}/tsgolint${r.platform === "win32" ? ".exe" : ""}`);
	return n.fileURLToPath(e);
}, B = (n, i, a, o, s) => {
	let { exit: c = !1, isJs: l = !0 } = s, u = t.resolve(v, "..", i);
	return e.existsSync(u) || (u = t.join(v, "node_modules", i)), l ? H(r.execPath, a, [u, ...o], { binName: n }) : H(u, a, o, {
		exit: c,
		binName: n
	});
}, V = async (t, n, i) => {
	let a = t;
	if (r.platform === "win32" && !t.toLowerCase().endsWith(".exe") && (t += ".exe"), e.existsSync(t)) {
		let { default: e } = await import("./lib.js").then((e) => /* @__PURE__ */ p(e.default, 1));
		try {
			t = await e(t);
		} catch {
			if (r.platform === "win32") try {
				t = await e(a + ".cmd");
			} catch {
				return { err: `executable ${t} not found on the system!` };
			}
			else return { err: `executable ${t} not found on the system!` };
		}
	}
	return H(t, n, i, {});
}, H = (e, n, a, { exit: o = !1, binName: s }) => {
	if (s ||= t.basename(e), r.platform === "win32" && e.endsWith(".cmd")) {
		let t = i.spawnSync(`"${e}"`, a, {
			stdio: "inherit",
			cwd: n,
			shell: !0
		});
		return U(s, t, o);
	}
	{
		let t = i.spawnSync(e, a, {
			cwd: n,
			stdio: "inherit"
		});
		return U(s, t, o);
	}
}, U = (e, t, n = !1) => {
	if (t.error) {
		let e = `spawn failed: ${k(t.error)}`;
		if (n) throw Error(e);
		return { err: e };
	}
	return t.status ? (n && (r.exitCode = t.status), { err: `'${e}' exited with status: ${t.status}` }) : {};
};
export { O as C, E as S, m as T, y as _, I as a, D as b, M as c, k as d, g as f, x as g, S as h, L as i, j as l, v as m, P as n, R as o, h as p, V as r, N as s, F as t, A as u, b as v, d as w, T as x, C as y };
