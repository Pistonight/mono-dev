import path from "node:path";
import fs from "node:fs";
import child_process from "node:child_process";

import {
    checkMonodevVersion,
    genEslintConfig,
    genOxlintConfig,
    genPackageConfig,
    genPrettierConfig,
    genTypeScriptConfig,
} from "#config";
import {
    executeNode,
    getProjectLocations,
    logError,
    logInfo,
    MONO_DEV_PATH,
    type PackageJson,
} from "#util";

export const runCheck = async (args: string[]): Promise<number> => {
    const { packageJsonPath, rootDir, cacheDir } = getProjectLocations();
    checkMonodevVersion(cacheDir);
    const packageJson: PackageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));

    const useOxlint = packageJson["pistonight/mono-dev"]?.oxlint;

    const result = await genPackageConfig(packageJson, packageJsonPath);
    if ("err" in result) {
        logError(`failed to config package: ` + result.err);
        return 1;
    }
    const ts = await genTypeScriptConfig(packageJson);
    if (ts.projectCount) {
        if (useOxlint) {
            genOxlintConfig(rootDir);
        } else {
            genEslintConfig(rootDir);
        }
    }
    genPrettierConfig(packageJson, rootDir);

    const fix = args.includes("--fix") || args.includes("-f");
    if (fix) {
        // typeck can happen first now that it's implemented
        // in a native language and fast
        if (!runTypeck(rootDir)) {
            return 31;
        }
        // in fix we need to run prettier first because it might
        // change eslint directives
        if (!runPrettier(rootDir, cacheDir, fix)) {
            return 51;
        }
        if (useOxlint) {
            if (!runOxlint(rootDir, fix)) {
                return 41;
            }
        } else {
            if (!runEslint(rootDir, cacheDir, fix)) {
                return 41;
            }
        }
    } else {
        // typeck can happen first now that it's implemented
        // in a native language and fast
        if (!runTypeck(rootDir)) {
            return 31;
        }
        // in check we can run eslint first because if prettier
        // also pass, it's not going to change eslint ignore directives
        if (useOxlint) {
            if (!runOxlint(rootDir, fix)) {
                return 41;
            }
        } else {
            if (!runEslint(rootDir, cacheDir, fix)) {
                return 41;
            }
        }
        if (!runPrettier(rootDir, cacheDir, fix)) {
            return 51;
        }
    }

    return 0;
};

const runTypeck = (rootDir: string): boolean => {
    const tscStartTime = Date.now();
    // typedoc still needs typescript 6 API so we need to install
    // the native preview package and use tsgo explicitly
    // (if we install both typescript versions then both will be called
    // tsc and we don't know what to do)
    const bin = "tsgo";
    const tscResult = executeNode(bin, rootDir, ["--build", "--pretty"]);
    if ("err" in tscResult) {
        logError("typeck failed!");
        return false;
    }
    const tscTime = Math.floor(Date.now() - tscStartTime);
    logInfo(`typeck passed (${tscTime}ms)`);
    return true;
};

const runEslint = (rootDir: string, cacheDir: string, fix: boolean): boolean => {
    const args = [
        ".",
        "--color",
        "--report-unused-disable-directives",
        "--max-warnings=0",
        "--cache",
        "--cache-location",
        path.join(cacheDir, ".eslint-cache"),
    ];
    if (fix) {
        args.push("--fix");
    }
    const eslintStartTime = Date.now();
    const eslintResult = executeNode("eslint", rootDir, args);
    if ("err" in eslintResult) {
        logError("eslint failed!");
        return false;
    }
    const eslintTime = Math.floor(Date.now() - eslintStartTime);
    logInfo(`eslint passed (${eslintTime}ms)`);
    return true;
};

const runOxlint = (rootDir: string, fix: boolean): boolean => {
    // note oxlint does not have a builtin cache for now (because it's already fast?)
    const args = [".", "--report-unused-disable-directives", "--deny-warnings"];
    if (fix) {
        args.push("--fix");
    }
    const oxlintStartTime = Date.now();
    const oxlintResult = executeNode("oxlint", rootDir, args);
    if ("err" in oxlintResult) {
        logError("oxlint failed!");
        return false;
    }
    const eslintTime = Math.floor(Date.now() - oxlintStartTime);
    logInfo(`oxlint passed (${eslintTime}ms)`);
    return true;
};

const runPrettier = (rootDir: string, cacheDir: string, fix: boolean) => {
    const ignorePath = path.join(rootDir, ".prettierignore");
    const cachePath = path.join(cacheDir, ".prettier-cache");
    const prettierWrapper = path.join(MONO_DEV_PATH, "bin", "prettier-wrapper.js");
    const prettierStartTime = Date.now();

    const child = child_process.spawnSync(
        process.argv[0],
        [prettierWrapper, ignorePath, cachePath, fix ? "-f" : "-c"],
        { cwd: rootDir, stdio: "pipe" },
    );
    if (child.error) {
        logError("failed to spawn prettier: " + child.error);
        return false;
    }
    if (child.status) {
        const text = child.stderr.toString("utf-8").trim();
        console.warn(
            text
                .split("\n")
                .map((x) => {
                    if (x.startsWith("[warn]")) {
                        x = x.substring(6);
                    }
                    return x.replace("Run Prettier with --write to fix.", "").trimEnd();
                })
                .join("\n"),
        );
        logError("prettier failed!");
        return false;
    }
    const prettierTime = Math.floor(Date.now() - prettierStartTime);
    logInfo(`prettier passed (${prettierTime}ms)`);
    return true;
};
