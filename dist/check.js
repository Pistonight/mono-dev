import e from "node:path";
import t from "node:fs";
import n from "node:child_process";
import { a as r, n as i, o as a, r as o, s, t as c } from "./config.js";
import { S as l, _ as u, b as d, d as f, i as p, m, n as h, t as g, x as _ } from "./util.js";
import { i as v, r as y, t as b } from "./project.js";
// src/cli/check.ts
var x = async (e) => {
	let { packageJsonPath: n, rootDir: p, cacheDir: m } = u();
	c(m);
	let h = JSON.parse(t.readFileSync(n, "utf-8")), g = h["pistonight/mono-dev"]?.oxlint, x = e.includes("--fix") || e.includes("-f"), E = e.includes("--config-only"), D = r(h);
	if (D.err) return d("failed to validate package: " + D.err), 1;
	let O = (async () => {
		let e = Date.now(), t = (async () => {
			try {
				let e = await y(h, n);
				return e.val ? { val: b(e.val, h) } : e;
			} catch (e) {
				return console.error(e), { err: f(e) };
			}
		})(), r = (async () => {
			try {
				let e = await i(h);
				if (!e.val) return e;
				let t = e.val, n = t.changed;
				if (t.projectCount) {
					if (g) {
						let e = await a(p);
						if (e.err) return e;
						e.val && (n = !0);
					} else {
						try {
							s(p);
						} catch (e) {
							return { err: f(e) };
						}
						n = !0;
					}
				}
				return t.changed = n, { val: t };
			} catch (e) {
				return console.error(e), { err: f(e) };
			}
		})(), c = (async () => {
			try {
				return await o(h, p);
			} catch (e) {
				return console.error(e), { err: f(e) };
			}
		})(), [l, u, m] = await Promise.all([
			t,
			r,
			c
		]), _ = !0;
		l.val || (d("failed to generate subpath: " + l.err), _ = !1), u.err && (d("failed to generate ts/lint config: " + u.err), _ = !1), m.err && (d("failed to generate fmt config: " + u.err), _ = !1);
		let v = Math.floor(Date.now() - e);
		if (!_) return {
			ok: !1,
			changed: !0,
			subpath: {},
			configTime: v
		};
		let x = l.val, S = u.val, C = m.val;
		return {
			ok: !0,
			changed: !x.isUpToDate || S.changed || C,
			subpath: x,
			tsConfig: S,
			configTime: v
		};
	})(), k, A = async (e) => {
		if (!k) {
			let t = Date.now(), r = await O;
			if (k = r, r.ok) {
				let e = await v(r.subpath, h, n);
				e.err && (d(`failed to update subpath imports: ${e.err}`), k = {
					ok: !1,
					changed: !0,
					subpath: {},
					configTime: r.configTime
				});
			}
			if (e) {
				let e = Math.floor(Date.now() - t);
				_(`config done (${e}ms; user ${r.configTime}ms)`);
			}
		}
		return k.ok ? k.changed ? "changed" : "ok" : "error";
	}, j = () => {
		try {
			if (!S(p)) return 31;
			if (x) {
				if (!T(p, m, x)) return 51;
				if (g) {
					if (!w(p, x)) return 41;
				} else if (!C(p, m, x)) return 41;
			} else {
				if (g) {
					if (!w(p, x)) return 41;
				} else if (!C(p, m, x)) return 41;
				if (!T(p, m, x)) return 51;
			}
		} catch (e) {
			return console.error(e), d(`execution error: ${f(e)}`), 71;
		}
		return 0;
	}, M = E ? 0 : j(), N = await A(M === 0);
	return N === "ok" ? M : N === "error" ? (d("there were config errors; run `pnpm exec mono config` to only run the config stage!"), 21) : E ? 0 : (l("config changed, automatically rerunning the check!"), j());
}, S = (e) => {
	let t = Date.now();
	if ("err" in p(e, ["--build", "--pretty"])) return d("typeck failed!"), !1;
	let n = Math.floor(Date.now() - t);
	return _(`typeck passed (${n}ms)`), !0;
}, C = (t, n, r) => {
	let i = [
		".",
		"--color",
		"--report-unused-disable-directives",
		"--max-warnings=0",
		"--cache",
		"--cache-location",
		e.join(n, ".eslint-cache")
	];
	r && i.push("--fix");
	let a = Date.now();
	if ("err" in g(t, i)) return d("eslint failed!"), !1;
	let o = Math.floor(Date.now() - a);
	return _(`eslint passed (${o}ms)`), !0;
}, w = (e, t) => {
	let n = [
		".",
		"--report-unused-disable-directives",
		"--deny-warnings"
	];
	t && n.push("--fix");
	let r = Date.now();
	if ("err" in h(e, n)) return d("oxlint failed!"), !1;
	let i = Math.floor(Date.now() - r);
	return _(`oxlint passed (${i}ms)`), !0;
}, T = (t, r, i) => {
	let a = e.join(t, ".prettierignore"), o = e.join(r, ".prettier-cache"), s = e.join(m, "bin", "prettier-wrapper.js"), c = Date.now(), l = n.spawnSync(process.argv[0], [
		s,
		a,
		o,
		i ? "-f" : "-c"
	], {
		cwd: t,
		stdio: "pipe"
	});
	if (l.error) return d("failed to spawn prettier: " + l.error), !1;
	if (l.status) {
		let e = l.stderr.toString("utf-8").trim();
		return console.warn(e.split("\n").map((e) => (e.startsWith("[warn]") && (e = e.substring(6)), e.replace("Run Prettier with --write to fix.", "").trimEnd())).join("\n")), d("prettier failed!"), !1;
	}
	let u = Math.floor(Date.now() - c);
	return _(`prettier passed (${u}ms)`), !0;
};
export { x as runCheck };
