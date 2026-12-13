import path from "node:path";

import { getIgnoreConfig } from "#project";
import { type Result, type PackageJson, writeChanged } from "#util";

export const genPrettierConfig = async (
    packageJson: PackageJson,
    rootDir: string,
): Promise<Result<boolean, string>> => {
    const ignore = [
        "*.yml",
        "*.yaml",
        "*.toml",
        "*.md",
        "*.html",
        "*.hbs",
        "tsconfig*.json",
        "eslint.config.js",
    ];
    const ignoreConfig = getIgnoreConfig(packageJson, rootDir);
    for (const line of ignoreConfig) {
        if (line.includes("tsconfig") || line.includes("eslint.config.js")) {
            continue;
        }
        ignore.push(line);
    }
    return await writeChanged(path.join(rootDir, ".prettierignore"), ignore.join("\n"));
};
