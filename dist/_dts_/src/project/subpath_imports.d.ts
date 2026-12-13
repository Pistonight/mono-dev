import { type PackageJson } from "../util/misc.ts";
import type { Result, Void } from "../util/result.ts";
/** Load, check, and update subpath imports if needed */
export declare const ensureSubpathImports: (packageJson: PackageJson, jsonPath: string) => Promise<Void<string>>;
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
export declare const loadSubpathImports: (packageJson: PackageJson, jsonPath: string) => Promise<Result<SubpathImports, string>>;
/** Check if subpath imports are up-to-date */
export declare const checkSubpathImports: (mappings: SubpathImports, packageJson: PackageJson) => SubpathImportsChecked;
/**
 * Write the mappings to the import field of package.json
 *
 * @param {Record<string, string> | undefined} mappings the "imports" map to write
 * @param {Record<string, unknown>} packageJson current package.json object, will be modified
 * @param {string} jsonPath path of package.json
 */
export declare const writeSubpathImports: (mappings: SubpathImportsChecked, packageJson: PackageJson, jsonPath: string) => Promise<Void<string>>;
