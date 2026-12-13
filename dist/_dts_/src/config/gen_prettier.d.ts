import { type Result, type PackageJson } from "#util";
export declare const genPrettierConfig: (packageJson: PackageJson, rootDir: string) => Promise<Result<boolean, string>>;
