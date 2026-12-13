import fs from "node:fs";
import path from "node:path";
import fs_promises from "node:fs/promises";

// note: not using subpath imports because they won't work in bootstrap
// if package.json does not already have the correct exports
import { normalizeLineEnds, type PackageJson, SRC, logWarn } from "../util/misc.ts";
import type { Result, Void } from "../util/result.ts";
import { stringifySortedIndent, stringifySorted } from "../util/json.ts";

/** Load, check, and update subpath imports if needed */
export const ensureSubpathImports = async (
    packageJson: PackageJson,
    jsonPath: string,
): Promise<Void<string>> => {
    const mappings = await loadSubpathImports(packageJson, jsonPath);
    if (!mappings.val) {
        return mappings;
    }
    const mappingsChecked = checkSubpathImports(mappings.val, packageJson);
    return await writeSubpathImports(mappingsChecked, packageJson, jsonPath);
};

export interface SubpathImports {
    /** If zapping imports is enabled */
    enabled: boolean;
    /** Map representing 'imports' in package.json */
    importMap: Record<string, string>;
}

export interface SubpathImportsChecked {
    /** If zapping imports is enabled */
    enabled: boolean;
    /** Map representing 'imports' in package.json */
    importMap: Record<string, string>;
    /** If the current package.json is up-to-date */
    isUpToDate: boolean;
}

export const loadSubpathImports = async (
    packageJson: PackageJson,
    jsonPath: string,
): Promise<Result<SubpathImports, string>> => {
    const options = packageJson["pistonight/mono-dev"] || {};
    if ("importmap" in options) {
        if (options.importmap === false) {
            return {
                val: {
                    enabled: false,
                    importMap: {},
                },
            };
        }
    }
    const mappings = await createSubpathImports(path.dirname(path.resolve(jsonPath)));
    if (mappings.val) {
        return {
            val: {
                enabled: true,
                importMap: mappings.val,
            },
        };
    }
    return mappings;
};

/** Create import mapping from directory structure */
const createSubpathImports = async (
    root: string,
): Promise<Result<Record<string, string>, string>> => {
    const rest: [string, string][] = [];
    const srcRoot = path.join(root, SRC);
    const cleanDirPath = (x: string): string => {
        return x.replace(/[\\/]+$/, "");
    };
    try {
        const top = await fs_promises.readdir(srcRoot);
        for (const p of top) {
            const srcPath = `${srcRoot}/${p}`;
            if (fs.statSync(srcPath).isDirectory()) {
                rest.push([cleanDirPath(srcPath), cleanDirPath(`${SRC}/${p}`)]);
            }
        }
    } catch {
        // ignore
    }

    const mappings: Record<string, string> = {};
    const SRC_REGEX = new RegExp("^" + SRC + "/");

    while (rest.length) {
        const next = rest.pop();
        if (!next) {
            break;
        }
        const [nextPath, nextPathRel] = next;
        try {
            const files = await fs_promises.readdir(nextPath);
            let dirs: [string, string][] = [];
            for (const f of files) {
                const srcPath = `${nextPath}/${f}`;
                if (f.match(/index\.(c|m)?tsx?$/)) {
                    mappings[nextPathRel.replace(SRC_REGEX, "#")] = `./${nextPathRel}/${f}`;
                    dirs = [];
                    break;
                }
                if (fs.statSync(srcPath).isDirectory()) {
                    dirs.push([cleanDirPath(srcPath), cleanDirPath(`${nextPathRel}/${f}`)]);
                }
            }
            rest.push(...dirs);
        } catch {
            // ignore
        }
    }

    return { val: mappings };
};

/** Check if subpath imports are up-to-date */
export const checkSubpathImports = (
    mappings: SubpathImports,
    packageJson: PackageJson,
): SubpathImportsChecked => {
    if (!mappings.enabled) {
        return {
            enabled: false,
            isUpToDate: true,
            importMap: {},
        };
    }
    const newImports = stringifySortedIndent(mappings.importMap, 4);
    if (packageJson.imports) {
        const currentImports = stringifySortedIndent(packageJson.imports, 4);
        if (currentImports === newImports) {
            return {
                enabled: true,
                isUpToDate: true,
                importMap: mappings.importMap,
            };
        }
    }
    return {
        enabled: true,
        isUpToDate: false,
        importMap: mappings.importMap,
    };
};

/**
 * Write the mappings to the import field of package.json
 *
 * @param {Record<string, string> | undefined} mappings the "imports" map to write
 * @param {Record<string, unknown>} packageJson current package.json object, will be modified
 * @param {string} jsonPath path of package.json
 */
export const writeSubpathImports = async (
    mappings: SubpathImportsChecked,
    packageJson: PackageJson,
    jsonPath: string,
): Promise<Void<string>> => {
    if (!mappings.enabled) {
        logWarn("auto subpath import mapping is disabled");
        return {};
    }
    if (mappings.isUpToDate) {
        // logInfo("subpath import mapping is up-to-date");
        return {};
    }
    const newImports = stringifySortedIndent(mappings.importMap, 4);
    const oldContent = (await fs_promises.readFile(jsonPath, "utf-8")).trim();
    const currentLines = oldContent.split("\n").map((x) => x.trimEnd());

    let startLine: number;
    let endLine: number;
    let isLastField: boolean;

    startLine = currentLines.indexOf(`    "imports": {`);
    if (startLine !== -1) {
        endLine = currentLines.indexOf(`    },`, startLine + 1);
        if (endLine === -1) {
            endLine = currentLines.indexOf(`    }`, startLine + 1);
            if (endLine === -1) {
                return {
                    err: "failed to edit 'imports' in package.json: cannot find end of 'imports' field. Please delete the field manually and retry",
                };
            }
            isLastField = true;
        } else {
            isLastField = false;
        }
    } else {
        startLine = currentLines.indexOf(`    "imports": {}`);
        if (startLine !== -1) {
            endLine = startLine;
            isLastField = true;
        } else {
            startLine = currentLines.indexOf(`    "imports": {},`);
            if (startLine !== -1) {
                endLine = startLine;
                isLastField = false;
            } else {
                // else: imports field not in old content
                startLine = endLine = -1;
                isLastField = false;
            }
        }
    }

    if (startLine === -1 && "imports" in packageJson) {
        return {
            err: "failed to edit 'imports' in package.json: cannot locate 'imports' field. Please delete the field manually and retry",
        };
    }

    let newContent: string;

    if (startLine !== -1) {
        const trailingComma = isLastField ? "" : ",";

        if (mappings) {
            currentLines.splice(
                startLine,
                endLine - startLine + 1,
                `    "imports": ${newImports}${trailingComma}`,
            );
        } else {
            currentLines.splice(startLine, endLine - startLine + 1);
        }
        newContent = normalizeLineEnds(currentLines.join("\n"));
    } else {
        if (mappings) {
            const oldContentWithoutClosing = oldContent.endsWith("}")
                ? oldContent.substring(0, oldContent.length - 1)
                : oldContent;
            newContent = normalizeLineEnds(
                oldContentWithoutClosing.trimEnd() + `,\n    "imports": ${newImports}\n}`,
            );
        } else {
            // logInfo("subpath import mapping is up-to-date");
            return {};
        }
    }
    const packageJsonCopy = { ...packageJson };
    if (!mappings) {
        delete packageJsonCopy.imports;
    } else {
        packageJsonCopy.imports = mappings.importMap;
    }
    const expectedContent = normalizeLineEnds(stringifySorted(packageJsonCopy) || "");
    try {
        const actualContent = normalizeLineEnds(stringifySorted(JSON.parse(newContent)) || "");
        if (expectedContent !== actualContent) {
            console.log({ expectedContent, actualContent });
            return {
                err: "failed to edit 'imports' in package.json: failed to edit 'imports'. Please delete the field manually and retry",
            };
        }
    } catch {
        return {
            err: "failed to edit 'imports' in package.json: failed to edit 'imports': content is not valid JSON after editing. Please delete the field manually and retry",
        };
    }

    await fs_promises.writeFile(jsonPath, newContent);
    if (!mappings) {
        delete packageJson.imports;
    } else {
        packageJson.imports = mappings.importMap;
    }
    logWarn("updated subpath import mapping");
    return {};
};
