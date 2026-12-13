import { ensureSubpathImports } from "#project";
import type { PackageJson, Void } from "#util";

export const genPackageConfig = async (
    packageJson: PackageJson,
    packageJsonPath: string,
): Promise<Void<string>> => {
    const validateResult = validatePackageConfig(packageJson);
    if (validateResult.err) {
        return validateResult;
    }
    return await ensureSubpathImports(packageJson, packageJsonPath);
};

export const validatePackageConfig = (packageJson: PackageJson): Void<string> => {
    if (!packageJson.private) {
        return {
            err: "'private' must be set to true to prevent accidental publishing; to pack for publishing please use mono publish",
        };
    }
    return {};
};
