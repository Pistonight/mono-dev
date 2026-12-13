import { type PackageJson, type Result } from "#util";
export interface TypeScriptConfigOutput {
    changed: boolean;
    projectCount: number;
    nonTsDirectories: string[];
}
export declare const genTypeScriptConfig: (packageJson: PackageJson) => Promise<Result<TypeScriptConfigOutput, string>>;
