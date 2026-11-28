import e from "node:path";
import t from "node:fs";
import { defineConfig as n, globalIgnores as r } from "eslint/config";
import i from "@eslint/js";
import a from "globals";
import o from "eslint-plugin-react-hooks";
import s from "eslint-plugin-react-refresh";
import c from "eslint-plugin-react-compiler";
import l from "typescript-eslint";
import "../plugins.js";
import { v as u, y as d } from "../util.js";
import { n as f } from "../project.js";
// src/plugins/eslint_monodev.ts
var p = { rules: {
	"no-keyof-typeof-alias": {
		meta: {
			type: "suggestion",
			messages: { noKeyofTypeofAlias: "Avoid exporting type aliases of the form 'keyof typeof X'. Inline the type so it shows up in the documentation more precisely." }
		},
		create(e) {
			return { "ExportNamedDeclaration > TSTypeAliasDeclaration": (t) => {
				let n = t.typeAnnotation;
				n.type === "TSTypeOperator" && n.operator === "keyof" && n.typeAnnotation?.type === "TSTypeQuery" && e.report({
					node: t,
					messageId: "noKeyofTypeofAlias"
				});
			} };
		}
	},
	"no-param-destructure": {
		meta: {
			type: "suggestion",
			messages: { noParamDestructure: "Avoid object destructuring in function parameters in library code. Use a named parameter to ensure it is presented properly in generated documentation." }
		},
		create(e) {
			function t(t) {
				for (let n of t.params) n.type === "ObjectPattern" && e.report({
					node: n,
					messageId: "noParamDestructure"
				});
			}
			return {
				"ExportNamedDeclaration > FunctionDeclaration": t,
				"ExportDefaultDeclaration > FunctionDeclaration": t,
				"ExportDefaultDeclaration > FunctionExpression": t,
				"ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression": t,
				"ExportDefaultDeclaration > ArrowFunctionExpression": t
			};
		}
	}
} }, m = () => {
	let f = u(), m = e.dirname(f), v = JSON.parse(t.readFileSync(f, "utf-8")), y = d(v, "react"), b = (v["pistonight/mono-dev"] || {}).lib !== !1;
	return g(n(r(_(v, m)), {
		extends: [
			i.configs.recommended,
			...l.configs.strict,
			...y ? [
				o.configs.flat.recommended,
				s.configs.vite,
				c.configs.recommended
			] : []
		],
		files: ["**/*.{ts,mts,cts,tsx}"],
		languageOptions: {
			ecmaVersion: 2020,
			globals: a.browser,
			parserOptions: {
				projectService: !0,
				tsconfigRootDir: m
			}
		},
		settings: y ? { react: { version: "19" } } : {},
		plugins: b ? { "monodev-eslint": p } : {},
		rules: {
			...y ? { "react-refresh/only-export-components": ["warn", { allowConstantExport: !0 }] } : {},
			"no-unused-vars": "off",
			"@typescript-eslint/consistent-type-imports": "warn",
			"@typescript-eslint/no-floating-promises": "warn",
			...b ? {
				"@typescript-eslint/consistent-type-definitions": ["warn", "interface"],
				"monodev-eslint/no-param-destructure": "warn",
				"monodev-eslint/no-keyof-typeof-alias": "warn"
			} : void 0,
			"@typescript-eslint/no-restricted-types": ["error", { types: { "WebAssembly.Module": "Anything is assignable to WebAssembly.Module; see https://github.com/microsoft/TypeScript-DOM-lib-generator/issues/2172" } }]
		}
	}), h());
}, h = () => ({
	"@typescript-eslint/no-unused-vars": ["warn", {
		args: "all",
		varsIgnorePattern: "^_",
		argsIgnorePattern: "^_"
	}],
	"@typescript-eslint/restrict-template-expressions": ["warn", { allowNumber: !0 }],
	"react/prop-types": "off"
}), g = (e, t) => {
	if (Array.isArray(e)) for (let n of e) g(n, t);
	else if (e.rules) {
		for (let n in t) if (e.rules[n]) {
			let r = t[n];
			typeof r == "function" ? e.rules[n] = r(e.rules[n]) : e.rules[n] = r;
		}
	}
	return e;
}, _ = (e, n) => {
	let r = ["./eslint.config.js"];
	for (let e of t.readdirSync(n)) try {
		if (t.statSync(`${n}/${e}`).isDirectory()) try {
			t.statSync(`${n}/${e}/env.d.ts`);
		} catch {
			r.push("./" + e);
		}
	} catch {}
	let i = f(e, n);
	for (let e of i) e.includes("tsconfig") || e.includes("eslint.config.js") || e.startsWith("!") || (e.startsWith("/") ? r.push(`.${e}`) : r.push(`**/${e}`));
	return r;
};
export { m as configure, g as overrideEslintConfig };
