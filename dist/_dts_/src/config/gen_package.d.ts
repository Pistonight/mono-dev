import type { PackageJson, Void } from "#util";
export declare const genPackageConfig: (packageJson: PackageJson, packageJsonPath: string) => Promise<Void<string>>;
export declare const validatePackageConfig: (packageJson: PackageJson) => Void<string>;
