import e from "node:fs";
import { execSync as t } from "node:child_process";
import { load as n } from "js-yaml";
import { b as r, x as i } from "./util.js";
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
function o(e, t) {
	let n = t + 1;
	for (; n < e.length && !/^ {2}\S/.test(e[n]);) n++;
	return n;
}
function s(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	if (a === -1) return null;
	let s = o(r, a), c = r.slice(a + 1, s).map((e) => e.trim() === "" ? e : "  " + e), l = [
		r[a],
		...n ? [`    desc: ${n}`] : [],
		"    cmds:",
		...c
	];
	return r.splice(a, s - a, ...l), r.join("\n");
}
function c(e, t, n) {
	let r = e.split("\n"), i = RegExp(`^  ${t}\\s*:`), a = r.findIndex((e) => i.test(e));
	return a === -1 ? null : (r.splice(a + 1, 0, `    desc: ${n}`), r.join("\n"));
}
function l(t) {
	let o = e.readFileSync(t, "utf8"), l = n(o)?.tasks;
	if (!l || typeof l != "object") return !1;
	let u = o, d = !1;
	for (let [e, n] of Object.entries(l)) {
		if (!n || typeof n != "object" || n.internal || n.desc) continue;
		let o = a[e];
		if (o || (i(`${t}: unknown task "${e}" — add a desc manually`), d = !0), Array.isArray(n)) {
			let n = s(u, e, o ?? null);
			if (n === null) {
				i(`${t}: could not locate task "${e}" in file`), d = !0;
				continue;
			}
			r(`${t}: converted shorthand for "${e}"${o ? " and added desc" : ""}`), u = n;
		} else if (o) {
			let n = c(u, e, o);
			if (n === null) {
				i(`${t}: could not locate task "${e}" in file`), d = !0;
				continue;
			}
			r(`${t}: added desc for "${e}"`), u = n;
		}
	}
	return u !== o && e.writeFileSync(t, u, "utf8"), d;
}
var u = () => {
	let e = t("git ls-files --cached --others --exclude-standard", { encoding: "utf8" }).split("\n").filter((e) => e === "Taskfile.yml" || e.endsWith("/Taskfile.yml"));
	if (e.length === 0) return r("no Taskfile.yml files found"), 0;
	let n = !1;
	for (let t of e) l(t) && (n = !0);
	return +!!n;
};
export { u as runTaskfile };
