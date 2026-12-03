import e from "node:path";
import t from "node:fs";
import { defineConfig as n, globalIgnores as r } from "eslint/config";
import i from "@eslint/js";
import a from "globals";
import o from "eslint-plugin-react-hooks";
import s from "eslint-plugin-react-refresh";
import c from "typescript-eslint";
import { v as l, y as u } from "../util.js";
import { n as d } from "../project.js";
// src/config/configure_eslint.ts
var f = () => {
	let d = l(), f = e.dirname(d), g = JSON.parse(t.readFileSync(d, "utf-8")), _ = u(g, "react"), v = (g["pistonight/mono-dev"] || {}).lib !== !1;
	return m(n(r(h(g, f)), {
		extends: [
			i.configs.recommended,
			...c.configs.strict,
			..._ ? [o.configs.flat.recommended, s.configs.vite] : []
		],
		files: ["**/*.{ts,mts,cts,tsx}"],
		languageOptions: {
			ecmaVersion: 2020,
			globals: a.browser,
			parserOptions: {
				projectService: !0,
				tsconfigRootDir: f
			}
		},
		settings: _ ? { react: { version: "19" } } : {},
		plugins: {},
		rules: {
			..._ ? { "react-refresh/only-export-components": ["warn", { allowConstantExport: !0 }] } : {},
			"no-unused-vars": "off",
			"@typescript-eslint/consistent-type-imports": "warn",
			"@typescript-eslint/no-floating-promises": "warn",
			...v ? { "@typescript-eslint/consistent-type-definitions": ["warn", "interface"] } : void 0,
			"@typescript-eslint/no-restricted-types": ["error", { types: { "WebAssembly.Module": "Anything is assignable to WebAssembly.Module; see https://github.com/microsoft/TypeScript-DOM-lib-generator/issues/2172" } }]
		}
	}), p());
}, p = () => ({
	"@typescript-eslint/no-unused-vars": ["warn", {
		args: "all",
		varsIgnorePattern: "^_",
		argsIgnorePattern: "^_"
	}],
	"@typescript-eslint/restrict-template-expressions": ["warn", { allowNumber: !0 }],
	"react/prop-types": "off"
}), m = (e, t) => {
	if (Array.isArray(e)) for (let n of e) m(n, t);
	else if (e.rules) {
		for (let n in t) if (e.rules[n]) {
			let r = t[n];
			typeof r == "function" ? e.rules[n] = r(e.rules[n]) : e.rules[n] = r;
		}
	}
	return e;
}, h = (e, n) => {
	let r = ["./eslint.config.js"];
	for (let e of t.readdirSync(n)) try {
		if (t.statSync(`${n}/${e}`).isDirectory()) try {
			t.statSync(`${n}/${e}/env.d.ts`);
		} catch {
			r.push("./" + e);
		}
	} catch {}
	let i = d(e, n);
	for (let e of i) e.includes("tsconfig") || e.includes("eslint.config.js") || e.startsWith("!") || (e.startsWith("/") ? r.push(`.${e}`) : r.push(`**/${e}`));
	return r;
};
export { f as configure, m as overrideEslintConfig };
