import e from "node:fs";
import { execSync as t } from "node:child_process";
import { load as n } from "js-yaml";
import { S as r, x as i } from "./util.js";
// src/cli/taskfile.ts
var a = {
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
function o() {
	return t("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter((e) => e === "Taskfile.yml" || e.endsWith("/Taskfile.yml"));
}
function s(e, t) {
	let n = t + 1;
	for (; n < e.length && !/^ {2}\S/.test(e[n]);) n++;
	return n;
}
function c(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	if (a === -1) return null;
	let o = s(r, a), c = r.slice(a + 1, o).map((e) => e.trim() === "" ? e : "  " + e), l = [
		r[a],
		...n ? [`    desc: ${n}`] : [],
		"    cmds:",
		...c
	];
	return r.splice(a, o - a, ...l), r.join("\n");
}
function l(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	return a === -1 ? null : (r.splice(a + 1, 0, `    desc: ${n}`), r.join("\n"));
}
function u(t) {
	let o = e.readFileSync(t, "utf8"), s = n(o)?.tasks;
	if (!s || typeof s != "object") return !1;
	let u = o, d = !1;
	for (let [e, n] of Object.entries(s)) {
		if (!n || typeof n != "object" || n.internal || n.desc) continue;
		let o = a[e];
		if (o || (r(`${t}: unknown task "${e}" — add a desc manually`), d = !0), Array.isArray(n)) {
			let n = c(u, e, o ?? null);
			if (n === null) {
				r(`${t}: could not locate task "${e}" in file`), d = !0;
				continue;
			}
			i(`${t}: converted shorthand for "${e}"${o ? " and added desc" : ""}`), u = n;
		} else if (o) {
			let n = l(u, e, o);
			if (n === null) {
				r(`${t}: could not locate task "${e}" in file`), d = !0;
				continue;
			}
			i(`${t}: added desc for "${e}"`), u = n;
		}
	}
	return u !== o && e.writeFileSync(t, u, "utf8"), d;
}
var d = () => {
	let e = o();
	if (e.length === 0) return i("no Taskfile.yml files found"), 0;
	let t = !1;
	for (let n of e) u(n) && (t = !0);
	return +!!t;
};
export { d as runTaskfile };
