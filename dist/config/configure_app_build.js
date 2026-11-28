import e from "node:fs";
import t from "node:path";
import { defineConfig as n } from "vite";
import { S as r, d as i, h as a, v as o, x as s } from "../util.js";
import { a as c, i as l, n as u, r as d, t as f } from "../gen_vite.js";
// src/config/configure_app_build.ts
var p = async (e) => {
	let t = await e;
	return n(typeof t == "function" ? async (e) => m(e, await t(e)) : async (e) => m(e, t));
}, m = (t, n) => {
	let i = o(), p = JSON.parse(e.readFileSync(i, "utf-8")), m = p["pistonight/mono-dev"] || {};
	if (s("injecting app-build configuration to vite"), n.plugins ? n.plugins.push(...l(p)) : n.plugins = l(p), n.define = n.define ? {
		...d(p, i),
		...n.define
	} : d(p, i), "worker" in m) {
		n.worker ||= {};
		let e = n.worker.plugins;
		n.worker.plugins = () => {
			let t = e ? e() : [];
			return t.push(...l(p)), t;
		}, m.worker !== "default" && (n.worker.format = m.worker);
	}
	n.resolve ||= {}, n.resolve.dedupe || (n.resolve.dedupe = []);
	for (let e of a(p, f)) n.resolve.dedupe.push(e);
	if (u(n, m), m.https && t.command === "serve" && !process.env.VITEST) {
		n.server ||= {};
		let e = h();
		if (e) {
			n.server.https || (n.server.https = {});
			let { key: t, cert: i, hostname: a } = e;
			n.server.https.key = t, n.server.https.cert = i, a && n.server.host !== a && (r("overriding server.host to " + a), n.server.host = a), n.server.hmr !== !1 && (n.server.hmr && typeof n.server.hmr != "boolean" || (n.server.hmr = {}), a && n.server.hmr.host !== a && (r("overriding server.hmr.host to " + a), n.server.hmr.host = a), n.server.hmr.protocol = "wss");
		}
	}
	return c(n, m), n;
}, h = () => {
	let n = (n) => {
		try {
			let a = t.join(n, ".cert", "cert.key"), o = t.join(n, ".cert", "cert.pem");
			if (!e.existsSync(a) || !e.existsSync(o)) return;
			let c = "";
			try {
				let t = e.readFileSync(o, "utf-8");
				for (let e of t.split("\n")) {
					let t = e.trim();
					if (t.toLowerCase().startsWith("subject=")) {
						let e = t.substring(8);
						for (let t of e.split(",")) {
							let [e, n] = t.split("=");
							if (e.trim().toLowerCase() === "cn") {
								c = n.trim();
								break;
							}
						}
						break;
					}
				}
			} catch (e) {
				r(`failed to read cert.pem: ${i(e)}`);
			}
			return s(`using HTTPS key and cert from "${n}"`), {
				key: a,
				cert: o,
				hostname: c
			};
		} catch {}
	}, a = n(".");
	if (a || (a = n(".."), a) || (a = n("../.."), a)) return a;
	r("HTTPS key and cert not found, not using HTTPS.");
};
export { p as configure };
