/** called by oxlint to setup config */
import path from "node:path";
import fs from "node:fs";
import url from "node:url";

import { defineConfig, type OxlintConfig } from "oxlint";

import { hasDependency, type PackageJson } from "#util";
import { getIgnoreConfig } from "#project";

export const configure = (
    // passing projectDir is required because oxlint lsp process
    // may start in the editor's workspace root instead of the package root
    projectDir: string,
) => {
    const rootDir = path.resolve(projectDir);
    const packageJsonPath = path.join(rootDir, "package.json");
    const packageJson: PackageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
    const enableReact = hasDependency(packageJson, "react");
    const monodevOptions = packageJson["pistonight/mono-dev"] || {};
    const isLib = !(monodevOptions.lib === false);
    const isNodeLib = monodevOptions.lib === "node";

    const env = findEnvironments(rootDir);
    const plugins: OxlintConfig["plugins"] = ["eslint", "typescript", "unicorn", "jsdoc"];
    if (enableReact) {
        plugins.push("react");
    }

    const noRestrictedGlobals: { name: string; message: string }[] = [];
    const noRestrictedImportPaths: { name: string; message: string }[] = [];
    if (!isNodeLib) {
        const bufferMessage =
            'Buffer is Node-only; Set lib: "node" in pistonight/mono-dev config in package.json, or use an alternative';
        // when writing non-node-only libraries,
        // we need to ensure some common Node-only stuff aren't used
        // (especially since there might be test code that requires node
        noRestrictedGlobals.push({ name: "Buffer", message: bufferMessage });
        noRestrictedImportPaths.push(
            { name: "buffer", message: bufferMessage },
            { name: "node:buffer", message: bufferMessage },
        );
    }

    const config = defineConfig({
        env: {
            builtin: true,
            browser: env.browser,
            node: env.node,
        },
        ignorePatterns: findIgnores(packageJson, rootDir),
        options: {
            typeAware: true,
            typeCheck: false, // handled by tsc
        },
        plugins,
        jsPlugins: [
            {
                name: "mono-dev",
                specifier: url.fileURLToPath(import.meta.resolve("mono-dev/oxlint-plugin")),
            },
        ],
        settings: enableReact
            ? {
                  react: { version: "19" },
              }
            : {},
        rules: {
            // covered by typescript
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
            "no-with": "off", // covered by TS strict mode

            "prefer-const": "warn",
            "prefer-rest-params": "error",
            "prefer-spread": "error",
            "no-array-constructor": "error",
            "no-useless-constructor": "warn",
            "no-var": "error",
            "no-unused-vars": [
                "warn",
                {
                    args: "all",
                    varsIgnorePattern: "^_",
                    argsIgnorePattern: "^_",
                    destructuredArrayIgnorePattern: "^_",
                },
            ],
            // force type to be import as type
            "typescript/consistent-type-imports": "warn",
            "typescript/no-restricted-types": [
                "error",
                {
                    types: {
                        "WebAssembly.Module":
                            "Anything is assignable to WebAssembly.Module; see https://github.com/microsoft/TypeScript-DOM-lib-generator/issues/2172",
                    },
                },
            ],
            "typescript/ban-ts-comment": [
                "error",
                {
                    "ts-expect-error": "allow-with-description",
                    "ts-ignore": true,
                    "ts-nocheck": true,
                    "ts-check": true,
                },
            ],
            "typescript/no-dynamic-delete": "warn",
            "typescript/no-empty-object-type": "error",
            "typescript/no-explicit-any": "warn",
            "typescript/no-extraneous-class": "error",
            "typescript/no-invalid-void-type": [
                "error",
                {
                    allowInGenericTypeArguments: true,
                },
            ],
            "typescript/no-namespace": "error",
            "typescript/no-non-null-asserted-nullish-coalescing": "error",
            "typescript/no-non-null-assertion": "error",
            "typescript/no-require-imports": "error",
            "typescript/no-unnecessary-type-constraint": "error",
            "typescript/no-unsafe-function-type": "error",
            "typescript/prefer-literal-enum-member": "error",
            "typescript/unified-signatures": "error",

            // additional experimental strict rules
            "typescript/no-unsafe-argument": "error",
            // "typescript/no-unsafe-class-instance-assignment": "error",
            "typescript/no-unsafe-return": "error",
            "typescript/no-unsafe-unary-minus": "error",
            // this makes the first code action of undefined variables the disable
            // rather than import which is a little bit annoying
            // "typescript/no-unsafe-call": "error",

            ...(noRestrictedGlobals.length > 0
                ? {
                      "no-restricted-globals": [
                          "error",
                          {
                              globals: noRestrictedGlobals,
                              checkGlobalObject: true,
                          },
                      ],
                  }
                : {}),
            ...(noRestrictedImportPaths.length > 0
                ? {
                      "no-restricted-imports": ["error", { paths: noRestrictedImportPaths }],
                  }
                : {}),

            ...(isLib
                ? {
                      // when writing library, use interface when possible gives better presentation
                      // in the documentation generated by typedoc
                      "typescript/consistent-type-definitions": ["warn", "interface"],
                      // avoid object destructuring in function params for clearer library APIs
                      "mono-dev/no-param-destructure": "warn",
                      // avoid exporting keyof typeof aliases as they produce poor typedoc output
                      "mono-dev/no-keyof-typeof-alias": "warn",
                  }
                : {}),

            ...(enableReact
                ? {
                      // covered by typescript
                      "react/jsx-no-undef": "off",

                      // old rules
                      "react/rules-of-hooks": "error",
                      "react/unsupported-syntax": "error",
                      "react/only-export-components": [
                          "warn",
                          {
                              allowConstantExport: true,
                          },
                      ],
                      // react compiler
                      "react/capitalized-calls": "warn",
                      "react/exhaustive-effect-dependencies": "warn",
                      "react/hooks": "warn",
                      "react/invariant": "warn",
                      "react/memo-dependencies": "warn",
                      "react/no-deriving-state-in-effects": "warn",
                      "react/rule-suppression": "warn",
                      // extra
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
                      "react/prefer-function-component": [
                          "error",
                          {
                              allowJsxUtilityClass: true,
                              allowErrorBoundary: true,
                          },
                      ],
                      "react/iframe-missing-sandbox": "error",
                  }
                : {}),
        },
    });

    return config;
};

interface Environment {
    browser: boolean;
    node: boolean;
}

const findEnvironments = (rootDir: string): Environment => {
    let browser = false;
    let node = false;
    for (const p of fs.readdirSync(rootDir)) {
        if (node && browser) {
            break;
        }
        try {
            if (!fs.statSync(`${rootDir}/${p}`).isDirectory()) {
                continue;
            }
            let envDts = "";
            try {
                envDts = fs.readFileSync(`${rootDir}/${p}/env.d.ts`, "utf8");
            } catch {
                continue;
            }
            for (const line of envDts.split("\n")) {
                if (node && browser) {
                    break;
                }
                const lineTrimmed = line.trim();
                if (lineTrimmed === '/// <reference types="node">') {
                    node = true;
                    continue;
                }
                if (lineTrimmed === '/// <reference lib="dom">') {
                    browser = true;
                    continue;
                }
            }
        } catch {
            // ignore
        }
    }
    return { browser, node };
};

const findIgnores = (packageJson: PackageJson, rootDir: string): string[] => {
    const ignores: string[] = [
        // ignore the config itself
        "./oxlint.config.*",
        // oxlint does not have a "files" filter, so we do the opposite
        // of excluding js files explicitly
        "**/*.js",
        "**/*.mjs",
        "**/*.cjs",
        "**/*.jsx",
    ];

    // ignore non-ts directories
    for (const p of fs.readdirSync(rootDir)) {
        try {
            if (fs.statSync(`${rootDir}/${p}`).isDirectory()) {
                try {
                    fs.statSync(`${rootDir}/${p}/env.d.ts`);
                } catch {
                    ignores.push("./" + p);
                }
            }
        } catch {
            // ignore
        }
    }
    const ignoreConfig = getIgnoreConfig(packageJson, rootDir);
    for (const line of ignoreConfig) {
        if (line.includes("tsconfig") || line.includes("oxlint.config")) {
            continue;
        }
        if (line.startsWith("!")) {
            continue;
        }
        if (line.startsWith("/")) {
            ignores.push(`${line}`);
        } else {
            ignores.push(`**/${line}`);
        }
    }
    return ignores;
};
