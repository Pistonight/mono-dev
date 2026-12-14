import e from "node:path";
import t from "node:fs";
import n from "node:url";
import { defineConfig as r } from "oxlint";
import { y as i } from "../util.js";
import { a } from "../project.js";
// src/config/configure_oxlint.ts
var o = (a) => {
	let o = e.resolve(a), l = e.join(o, "package.json"), u = JSON.parse(t.readFileSync(l, "utf-8")), d = i(u, "react"), f = u["pistonight/mono-dev"] || {}, p = f.lib !== !1, m = f.lib === "node", h = s(o), g = [
		"eslint",
		"typescript",
		"unicorn",
		"jsdoc"
	];
	d && g.push("react");
	let _ = [], v = [];
	if (!m) {
		let e = "Buffer is Node-only; Set lib: \"node\" in pistonight/mono-dev config in package.json, or use an alternative";
		_.push({
			name: "Buffer",
			message: e
		}), v.push({
			name: "buffer",
			message: e
		}, {
			name: "node:buffer",
			message: e
		});
	}
	return r({
		env: {
			builtin: !0,
			browser: h.browser,
			node: h.node
		},
		ignorePatterns: c(u, o),
		options: {
			typeAware: !0,
			typeCheck: !1
		},
		plugins: g,
		jsPlugins: [{
			name: "mono-dev",
			specifier: n.fileURLToPath(import.meta.resolve("mono-dev/oxlint-plugin"))
		}],
		settings: d ? { react: { version: "19" } } : {},
		rules: {
			"constructor-super": "off",
			"no-class-assign": "off",
			"no-const-assign": "off",
			"no-dupe-class-members": "off",
			"no-dupe-keys": "off",
			"no-func-assign": "off",
			"no-new-native-nonconstructor": "off",
			"no-obj-calls": "off",
			"no-setter-return": "off",
			"no-this-before-super": "off",
			"no-unreachable": "off",
			"no-unsafe-negation": "off",
			"no-with": "off",
			"prefer-const": "warn",
			"prefer-rest-params": "error",
			"prefer-spread": "error",
			"no-array-constructor": "error",
			"no-useless-constructor": "warn",
			"no-var": "error",
			"no-unused-vars": ["warn", {
				args: "all",
				varsIgnorePattern: "^_",
				argsIgnorePattern: "^_",
				destructuredArrayIgnorePattern: "^_"
			}],
			"typescript/consistent-type-imports": "warn",
			"typescript/no-restricted-types": ["error", { types: { "WebAssembly.Module": "Anything is assignable to WebAssembly.Module; see https://github.com/microsoft/TypeScript-DOM-lib-generator/issues/2172" } }],
			"typescript/ban-ts-comment": ["error", {
				"ts-expect-error": "allow-with-description",
				"ts-ignore": !0,
				"ts-nocheck": !0,
				"ts-check": !0
			}],
			"typescript/no-dynamic-delete": "warn",
			"typescript/no-empty-object-type": "error",
			"typescript/no-explicit-any": "warn",
			"typescript/no-extraneous-class": "error",
			"typescript/no-invalid-void-type": ["error", { allowInGenericTypeArguments: !0 }],
			"typescript/no-namespace": "error",
			"typescript/no-non-null-asserted-nullish-coalescing": "error",
			"typescript/no-non-null-assertion": "error",
			"typescript/no-require-imports": "error",
			"typescript/no-unnecessary-type-constraint": "error",
			"typescript/no-unsafe-function-type": "error",
			"typescript/prefer-literal-enum-member": "error",
			"typescript/unified-signatures": "error",
			"typescript/no-unsafe-argument": "error",
			"typescript/no-unsafe-return": "error",
			"typescript/no-unsafe-unary-minus": "error",
			..._.length > 0 ? { "no-restricted-globals": ["error", {
				globals: _,
				checkGlobalObject: !0
			}] } : {},
			...v.length > 0 ? { "no-restricted-imports": ["error", { paths: v }] } : {},
			...p ? {
				"typescript/consistent-type-definitions": ["warn", "interface"],
				"mono-dev/no-param-destructure": "warn",
				"mono-dev/no-keyof-typeof-alias": "warn"
			} : {},
			...d ? {
				"react/jsx-no-undef": "off",
				"react/rules-of-hooks": "error",
				"react/unsupported-syntax": "error",
				"react/only-export-components": ["warn", { allowConstantExport: !0 }],
				"react/capitalized-calls": "warn",
				"react/exhaustive-effect-dependencies": "warn",
				"react/hooks": "warn",
				"react/invariant": "warn",
				"react/memo-dependencies": "warn",
				"react/no-deriving-state-in-effects": "warn",
				"react/rule-suppression": "warn",
				"react/button-has-type": "warn",
				"react/display-name": "warn",
				"react/jsx-max-depth": ["warn", { max: 8 }],
				"react/jsx-no-comment-textnodes": "warn",
				"react/jsx-no-constructed-context-values": "warn",
				"react/jsx-no-literals": "warn",
				"react/jsx-no-script-url": "error",
				"react/jsx-no-target-blank": "error",
				"react/jsx-no-useless-fragment": "warn",
				"react/no-unescaped-entities": "error",
				"react/no-array-index-key": "warn",
				"react/prefer-function-component": ["error", {
					allowJsxUtilityClass: !0,
					allowErrorBoundary: !0
				}],
				"react/iframe-missing-sandbox": "error"
			} : {}
		}
	});
}, s = (e) => {
	let n = !1, r = !1;
	for (let i of t.readdirSync(e)) {
		if (r && n) break;
		try {
			if (!t.statSync(`${e}/${i}`).isDirectory()) continue;
			let a = "";
			try {
				a = t.readFileSync(`${e}/${i}/env.d.ts`, "utf8");
			} catch {
				continue;
			}
			for (let e of a.split("\n")) {
				if (r && n) break;
				let t = e.trim();
				t === "/// <reference types=\"node\">" ? r = !0 : t === "/// <reference lib=\"dom\">" && (n = !0);
			}
		} catch {}
	}
	return {
		browser: n,
		node: r
	};
}, c = (e, n) => {
	let r = [
		"./oxlint.config.*",
		"**/*.js",
		"**/*.mjs",
		"**/*.cjs",
		"**/*.jsx"
	];
	for (let e of t.readdirSync(n)) try {
		if (t.statSync(`${n}/${e}`).isDirectory()) try {
			t.statSync(`${n}/${e}/env.d.ts`);
		} catch {
			r.push("./" + e);
		}
	} catch {}
	let i = a(e, n);
	for (let e of i) e.includes("tsconfig") || e.includes("oxlint.config") || e.startsWith("!") || (e.startsWith("/") ? r.push(`${e}`) : r.push(`**/${e}`));
	return r;
};
export { o as configure };
