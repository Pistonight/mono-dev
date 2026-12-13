import path from "node:path";

import { type Result, writeChanged } from "#util";

export const genOxlintConfig = async (rootDir: string): Promise<Result<boolean, string>> => {
    // we have to emit .mts even though our file is completely JS
    // this is because oxlint by default will not look for JS configs,
    // which will require additional LSP setup
    const configPath = path.join(rootDir, "oxlint.config.mts");
    const config = `/* oxlint-disable */\nimport { configure } from "mono-dev/oxlint-config";\nexport default configure(import.meta.dirname);`;
    return await writeChanged(configPath, config);
};
