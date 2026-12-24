import e from "node:path";
import t from "node:fs";
import n from "node:child_process";
import { a as r, n as i, o as a, r as o, t as s } from "./config.js";
import { b as c, g as l, p as u, r as d, t as f, u as p, x as m, y as h } from "./util.js";
import { i as g, r as _, t as v } from "./project.js";
// src/cli/check.ts
var y = async (e) => {
	let { packageJsonPath: n, rootDir: u, cacheDir: d } = l();
	s(d);
	let f = JSON.parse(t.readFileSync(n, "utf-8")), y = e.includes("--fix") || e.includes("-f"), C = e.includes("--config-only"), w = r(f);
	if (w.err) return h("failed to validate package: " + w.err), 1;
	let T = (async () => {
		let e = Date.now(), t = (async () => {
			try {
				let e = await _(f, n);
				return e.val ? { val: v(e.val, f) } : e;
			} catch (e) {
				return console.error(e), { err: p(e) };
			}
		})(), r = (async () => {
			try {
				let e = await i(f);
				if (!e.val) return e;
				let t = e.val, n = t.changed;
				if (t.projectCount) {
					let e = await a(u);
					if (e.err) return e;
					e.val && (n = !0);
				}
				return t.changed = n, { val: t };
			} catch (e) {
				return console.error(e), { err: p(e) };
			}
		})(), s = (async () => {
			try {
				return await o(f, u);
			} catch (e) {
				return console.error(e), { err: p(e) };
			}
		})(), [c, l, d] = await Promise.all([
			t,
			r,
			s
		]), m = !0;
		c.val || (h("failed to generate subpath: " + c.err), m = !1), l.err && (h("failed to generate ts/lint config: " + l.err), m = !1), d.err && (h("failed to generate fmt config: " + l.err), m = !1);
		let g = Math.floor(Date.now() - e);
		if (!m) return {
			ok: !1,
			changed: !0,
			subpath: {},
			configTime: g
		};
		let y = c.val, b = l.val, x = d.val;
		return {
			ok: !0,
			changed: !y.isUpToDate || b.changed || x,
			subpath: y,
			tsConfig: b,
			configTime: g
		};
	})(), E, D = async (e) => {
		if (!E) {
			let t = Date.now(), r = await T;
			if (E = r, r.ok) {
				let e = await g(r.subpath, f, n);
				e.err && (h(`failed to update subpath imports: ${e.err}`), E = {
					ok: !1,
					changed: !0,
					subpath: {},
					configTime: r.configTime
				});
			}
			if (e) {
				let e = Math.floor(Date.now() - t);
				c(`config done (${e}ms; user ${r.configTime}ms)`);
			}
		}
		return E.ok ? E.changed ? "changed" : "ok" : "error";
	}, O = () => {
		try {
			if (!b(u)) return 31;
			if (y) {
				if (!S(u, d, y)) return 51;
				if (!x(u, y)) return 41;
			} else {
				if (!x(u, y)) return 41;
				if (!S(u, d, y)) return 51;
			}
		} catch (e) {
			return console.error(e), h(`execution error: ${p(e)}`), 71;
		}
		return 0;
	}, k = C ? 0 : O(), A = await D(k === 0);
	return A === "ok" ? k : A === "error" ? (h("there were config errors; run `pnpm exec mono config` to only run the config stage!"), 21) : C ? 0 : (m("config changed, automatically rerunning the check!"), O());
}, b = (e) => {
	let t = Date.now();
	if ("err" in d(e, ["--build", "--pretty"])) return h("typeck failed!"), !1;
	let n = Math.floor(Date.now() - t);
	return c(`typeck passed (${n}ms)`), !0;
}, x = (e, t) => {
	let n = [
		".",
		"--report-unused-disable-directives",
		"--deny-warnings"
	];
	t && n.push("--fix");
	let r = Date.now();
	if ("err" in f(e, n)) return h("oxlint failed!"), !1;
	let i = Math.floor(Date.now() - r);
	return c(`oxlint passed (${i}ms)`), !0;
}, S = (t, r, i) => {
	let a = e.join(t, ".prettierignore"), o = e.join(r, ".prettier-cache"), s = e.join(u, "bin", "prettier-wrapper.js"), l = Date.now(), d = n.spawnSync(process.argv[0], [
		s,
		a,
		o,
		i ? "-f" : "-c"
	], {
		cwd: t,
		stdio: "pipe"
	});
	if (d.error) return h("failed to spawn prettier: " + d.error), !1;
	if (d.status) {
		let e = d.stderr.toString("utf-8").trim();
		return console.warn(e.split("\n").map((e) => (e.startsWith("[warn]") && (e = e.substring(6)), e.replace("Run Prettier with --write to fix.", "").trimEnd())).join("\n")), h("prettier failed!"), !1;
	}
	let f = Math.floor(Date.now() - l);
	return c(`prettier passed (${f}ms)`), !0;
};
export { y as runCheck };
