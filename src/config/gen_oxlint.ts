import path from "node:path";
import fs from "node:fs";

import { normalizeLineEnds } from "#util";

export const genOxlintConfig = (rootDir: string) => {
    // we have to emit .mts even though our file is completely JS
    // this is because oxlint by default will not look for .mjs configs
    const configPath = path.join(rootDir, "oxlint.config.mts");
    const config = `import { configure } from "mono-dev/oxlint-config"; export default configure();`;
    fs.writeFileSync(configPath, normalizeLineEnds(config));
};
