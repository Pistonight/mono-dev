import path from "node:path";
import fs from "node:fs";
import child_process from "node:child_process";

import {
    checkMonodevVersion,
    genEslintConfig,
    genOxlintConfig,
    genPrettierConfig,
    genTypeScriptConfig,
    type TypeScriptConfigOutput,
    validatePackageConfig,
} from "#config";
import {
    errstr,
    executeESLint,
    executeOxlint,
    executeTsc,
    getProjectLocations,
    logError,
    logInfo,
    logWarn,
    MONO_DEV_PATH,
    type Result,
    type PackageJson,
} from "#util";
import {
    checkSubpathImports,
    loadSubpathImports,
    type SubpathImportsChecked,
    writeSubpathImports,
} from "#project";

export const runCheck = async (args: string[]): Promise<number> => {
    const { packageJsonPath, rootDir, cacheDir } = getProjectLocations();
    checkMonodevVersion(cacheDir);
    const packageJson: PackageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));

    const useOxlint = packageJson["pistonight/mono-dev"]?.oxlint;
    const fix = args.includes("--fix") || args.includes("-f");
    const configOnly = args.includes("--config-only");

    const validateResult = validatePackageConfig(packageJson);
    if (validateResult.err) {
        logError(`failed to validate package: ` + validateResult.err);
        return 1;
    }

    const configPromise = (async () => {
        const configStartTime = Date.now();

        const subpathPromise: Promise<Result<SubpathImportsChecked, string>> = (async () => {
            try {
                const result = await loadSubpathImports(packageJson, packageJsonPath);
                if (!result.val) {
                    return result;
                }
                const checked = checkSubpathImports(result.val, packageJson);
                return { val: checked };
            } catch (e) {
                console.error(e);
                return { err: errstr(e) };
            }
        })();
        const tslintConfigPromise: Promise<Result<TypeScriptConfigOutput, string>> = (async () => {
            try {
                const result = await genTypeScriptConfig(packageJson);
                if (!result.val) {
                    return result;
                }
                const ts = result.val;
                let changed = ts.changed;
                if (ts.projectCount) {
                    if (useOxlint) {
                        const oxlintResult = await genOxlintConfig(rootDir);
                        if (oxlintResult.err) {
                            return oxlintResult;
                        }
                        if (oxlintResult.val) {
                            changed = true;
                        }
                    } else {
                        try {
                            genEslintConfig(rootDir);
                        } catch (e) {
                            return { err: errstr(e) };
                        }
                        changed = true;
                    }
                }
                ts.changed = changed;
                return { val: ts };
            } catch (e) {
                console.error(e);
                return { err: errstr(e) };
            }
        })();
        const fmtConfigPromise = (async () => {
            try {
                return await genPrettierConfig(packageJson, rootDir);
            } catch (e) {
                console.error(e);
                return { err: errstr(e) };
            }
        })();

        const [subpathResult, tsConfigResult, fmtConfigResult] = await Promise.all([
            subpathPromise,
            tslintConfigPromise,
            fmtConfigPromise,
        ]);

        let ok = true;
        if (!subpathResult.val) {
            logError(`failed to generate subpath: ` + subpathResult.err);
            ok = false;
        }
        if (tsConfigResult.err) {
            logError(`failed to generate ts/lint config: ` + tsConfigResult.err);
            ok = false;
        }
        if (fmtConfigResult.err) {
            logError(`failed to generate fmt config: ` + tsConfigResult.err);
            ok = false;
        }
        const configTime = Math.floor(Date.now() - configStartTime);
        if (!ok) {
            return {
                ok: false,
                changed: true,
                subpath: {},
                configTime,
            } as const;
        }
        const subpath = subpathResult.val as SubpathImportsChecked;
        const tsConfig = tsConfigResult.val as TypeScriptConfigOutput;
        const fmtConfigChanged = fmtConfigResult.val as boolean;
        const changed = !subpath.isUpToDate || tsConfig.changed || fmtConfigChanged;

        return {
            ok: true,
            changed,
            subpath,
            tsConfig,
            configTime,
        } as const;
    })();

    let configDone: Awaited<typeof configPromise> | undefined;
    const waitForConfig = async (printTime: boolean) => {
        if (!configDone) {
            const configRealStartTime = Date.now();
            const config = await configPromise;
            configDone = config;
            if (config.ok) {
                const result = await writeSubpathImports(
                    config.subpath,
                    packageJson,
                    packageJsonPath,
                );
                if (result.err) {
                    logError(`failed to update subpath imports: ${result.err}`);
                    configDone = {
                        ok: false,
                        changed: true,
                        subpath: {},
                        configTime: config.configTime,
                    };
                }
            }
            if (printTime) {
                const configRealTime = Math.floor(Date.now() - configRealStartTime);
                logInfo(`config done (${configRealTime}ms; user ${config.configTime}ms)`);
            }
        }
        if (!configDone.ok) {
            return "error";
        }
        if (configDone.changed) {
            return "changed";
        }
        return "ok";
    };

    const doRun = () => {
        try {
            // typeck can always happen first now that it's implemented
            // in a native language and fast
            if (!runTypeck(rootDir)) {
                return 31;
            }

            if (fix) {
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
        } catch (e) {
            console.error(e);
            logError(`execution error: ${errstr(e)}`);
            return 71;
        }

        return 0;
    };

    // run before config is ready, so if the config is already up-to-date, it's faster
    const firstResult = configOnly ? 0 : doRun();
    const configResult = await waitForConfig(firstResult === 0);
    if (configResult === "ok") {
        // config didn't change, first run is the result
        return firstResult;
    }
    if (configResult === "error") {
        logError(
            "there were config errors; run `pnpm exec mono config` to only run the config stage!",
        );
        return 21;
    }
    if (configOnly) {
        return 0;
    }
    logWarn("config changed, automatically rerunning the check!");
    // config changed, rerun the check
    return doRun();
};

const runTypeck = (rootDir: string): boolean => {
    const tscStartTime = Date.now();
    const tscResult = executeTsc(rootDir, ["--build", "--pretty"]);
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
    const eslintResult = executeESLint(rootDir, args);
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
    const oxlintResult = executeOxlint(rootDir, args);
    if ("err" in oxlintResult) {
        logError("oxlint failed!");
        return false;
    }
    const oxlintTime = Math.floor(Date.now() - oxlintStartTime);
    logInfo(`oxlint passed (${oxlintTime}ms)`);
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
