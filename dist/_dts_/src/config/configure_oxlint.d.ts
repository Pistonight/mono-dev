export declare const configure: (projectDir: string) => {
    env: {
        builtin: true;
        browser: boolean;
        node: boolean;
    };
    ignorePatterns: string[];
    options: {
        typeAware: true;
        typeCheck: false;
    };
    plugins: ("eslint" | "import" | "jest" | "jsdoc" | "jsx-a11y" | "nextjs" | "node" | "oxc" | "promise" | "react" | "react-perf" | "typescript" | "unicorn" | "vitest" | "vue")[];
    jsPlugins: {
        name: string;
        specifier: string;
    }[];
    settings: {
        react: {
            version: string;
        };
    } | {
        react?: undefined;
    };
    rules: {
        "constructor-super": "off";
        "no-class-assign": "off";
        "no-const-assign": "off";
        "no-dupe-class-members": "off";
        "no-dupe-keys": "off";
        "no-func-assign": "off";
        "no-new-native-nonconstructor": "off";
        "no-obj-calls": "off";
        "no-setter-return": "off";
        "no-this-before-super": "off";
        "no-unreachable": "off";
        "no-unsafe-negation": "off";
        "no-with": "off";
        "prefer-const": "warn";
        "prefer-rest-params": "error";
        "prefer-spread": "error";
        "no-array-constructor": "error";
        "no-useless-constructor": "warn";
        "no-var": "error";
        "no-unused-vars": ["warn", {
            args: "all";
            varsIgnorePattern: string;
            argsIgnorePattern: string;
            destructuredArrayIgnorePattern: string;
        }];
        "typescript/consistent-type-imports": "warn";
        "typescript/no-restricted-types": ["error", {
            types: {
                "WebAssembly.Module": string;
            };
        }];
        "typescript/ban-ts-comment": ["error", {
            "ts-expect-error": "allow-with-description";
            "ts-ignore": true;
            "ts-nocheck": true;
            "ts-check": true;
        }];
        "typescript/no-dynamic-delete": "warn";
        "typescript/no-empty-object-type": "error";
        "typescript/no-explicit-any": "warn";
        "typescript/no-extraneous-class": "error";
        "typescript/no-invalid-void-type": ["error", {
            allowInGenericTypeArguments: true;
        }];
        "typescript/no-namespace": "error";
        "typescript/no-non-null-asserted-nullish-coalescing": "error";
        "typescript/no-non-null-assertion": "error";
        "typescript/no-require-imports": "error";
        "typescript/no-unnecessary-type-constraint": "error";
        "typescript/no-unsafe-function-type": "error";
        "typescript/prefer-literal-enum-member": "error";
        "typescript/unified-signatures": "error";
        "typescript/no-unsafe-argument": "error";
        "typescript/no-unsafe-return": "error";
        "typescript/no-unsafe-unary-minus": "error";
        "no-restricted-globals"?: ["error", {
            globals: {
                name: string;
                message: string;
            }[];
            checkGlobalObject: true;
        }] | undefined;
        "no-restricted-imports"?: ["error", {
            paths: {
                name: string;
                message: string;
            }[];
        }] | undefined;
        "typescript/consistent-type-definitions"?: ["warn", "interface"] | undefined;
        "mono-dev/no-param-destructure"?: "warn" | undefined;
        "mono-dev/no-keyof-typeof-alias"?: "warn" | undefined;
        "react/jsx-no-undef"?: "off" | undefined;
        "react/rules-of-hooks"?: "error" | undefined;
        "react/unsupported-syntax"?: "error" | undefined;
        "react/only-export-components"?: ["warn", {
            allowConstantExport: true;
        }] | undefined;
        "react/capitalized-calls"?: "warn" | undefined;
        "react/exhaustive-effect-dependencies"?: "warn" | undefined;
        "react/hooks"?: "warn" | undefined;
        "react/invariant"?: "warn" | undefined;
        "react/memo-dependencies"?: "warn" | undefined;
        "react/no-deriving-state-in-effects"?: "warn" | undefined;
        "react/rule-suppression"?: "warn" | undefined;
        "react/button-has-type"?: "warn" | undefined;
        "react/display-name"?: "warn" | undefined;
        "react/jsx-max-depth"?: ["warn", {
            max: number;
        }] | undefined;
        "react/jsx-no-comment-textnodes"?: "warn" | undefined;
        "react/jsx-no-constructed-context-values"?: "warn" | undefined;
        "react/jsx-no-literals"?: "warn" | undefined;
        "react/jsx-no-script-url"?: "error" | undefined;
        "react/jsx-no-target-blank"?: "error" | undefined;
        "react/jsx-no-useless-fragment"?: "warn" | undefined;
        "react/no-unescaped-entities"?: "error" | undefined;
        "react/no-array-index-key"?: "warn" | undefined;
        "react/prefer-function-component"?: ["error", {
            allowJsxUtilityClass: true;
            allowErrorBoundary: true;
        }] | undefined;
        "react/iframe-missing-sandbox"?: "error" | undefined;
    };
};
