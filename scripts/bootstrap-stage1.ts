import fs from "node:fs";
import { ensureSubpathImports } from "../src/project/subpath_imports.ts";
import type { PackageJson } from "../src/util/misc.ts";

const result = await ensureSubpathImports(
    JSON.parse(fs.readFileSync("package.json", "utf-8")) as PackageJson,
    "package.json",
);

if (result.err) {
    console.error("ensureSubpathImports failed: " + result.err);
    process.exit(1);
}
