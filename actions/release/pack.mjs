import fs from "node:fs";
import path from "node:path";
import child_process from "node:child_process";

import { writeGitHubOutput } from "../util.mjs";

const {
    MONODEV_RELEASE_FILES,
    MONODEV_RELEASE_PACK,
    MONODEV_RELEASE_HAS_MINISIGN_KEY,
    MONODEV_RELEASE_ARTIFACTS_PATH,
    MONODEV_RELEASE_WORKSPACE,
    MONODEV_RELEASE_APPEND_VERSION,
    MONODEV_RELEASE_VERSION,
} = process.env;

const shouldUseZip = (name) => {
    return name.toLowerCase().includes("pc-windows-msvc");
};

const packPattern = MONODEV_RELEASE_PACK.trim();
console.log(`Pack pattern: ${packPattern}`);
let packPatternMatcher;
if (packPattern === "true" || packPattern === "**") {
    packPatternMatcher = () => true;
} else if (packPattern === "false") {
    packPatternMatcher = () => false;
} else if (packPattern.startsWith("*")) {
    const suffix = packPattern.substring(1);
    if (suffix.endsWith("*")) {
        const middle = suffix.substring(0, suffix.length - 1);
        packPatternMatcher = (dir_name) => dir_name.includes(middle);
    } else {
        packPatternMatcher = (dir_name) => dir_name.endsWith(suffix);
    }
} else if (packPattern.endsWith("*")) {
    const prefix = packPattern.substring(0, packPattern.length - 1);
    packPatternMatcher = (dir_name) => dir_name.startsWith(prefix);
} else {
    packPatternMatcher = (dir_name) => dir_name === packPattern;
}

const appendVersion = `${MONODEV_RELEASE_APPEND_VERSION}`.toLowerCase() === "true";
const hasMinisignKey = `${MONODEV_RELEASE_HAS_MINISIGN_KEY}`.toLowerCase() === "true";

const workspace = MONODEV_RELEASE_WORKSPACE;
const artifactsPathInput = (MONODEV_RELEASE_ARTIFACTS_PATH || "").trim();
const artifactsPath = artifactsPathInput ? path.resolve(workspace, artifactsPathInput) : "";
const BIN = "7z";
const packDir = (dir_name) => {
    if (!packPatternMatcher(dir_name)) {
        console.log(`${dir_name} filtered out by the pack pattern`);
        return undefined;
    }
    console.log(`Packing ${dir_name}...`);
    const useZip = shouldUseZip(dir_name);

    let outputFile;
    if (useZip) {
        if (appendVersion) {
            outputFile = `${artifactsPath}/${dir_name}-${MONODEV_RELEASE_VERSION}.zip`;
        } else {
            outputFile = `${artifactsPath}/${dir_name}.zip`;
        }
        const child = child_process.spawnSync(
            BIN,
            ["a", "-tzip", outputFile, `${artifactsPath}/${dir_name}/*`],
            { stdio: "inherit" },
        );
        if (child.error || child.status !== 0) {
            console.error(
                `Error packing ${dir_name} with zip:`,
                child.error || `Exited with code ${child.status}`,
            );
            throw new Error(`Failed to pack ${dir_name} with zip`);
        }
    } else {
        if (appendVersion) {
            outputFile = `${artifactsPath}/${dir_name}-${MONODEV_RELEASE_VERSION}.tar.gz`;
        } else {
            outputFile = `${artifactsPath}/${dir_name}.tar.gz`;
        }
        const intermediateTar = `${artifactsPath}/${dir_name}.tar`;
        let child = child_process.spawnSync(
            BIN,
            ["a", "-ttar", intermediateTar, `${artifactsPath}/${dir_name}/*`],
            { stdio: "inherit" },
        );
        if (child.error || child.status !== 0) {
            console.error(
                `Error packing ${dir_name} with tar:`,
                child.error || `Exited with code ${child.status}`,
            );
            throw new Error(`Failed to pack ${dir_name} with tar`);
        }
        child = child_process.spawnSync(BIN, ["a", "-tgzip", outputFile, intermediateTar], {
            stdio: "inherit",
        });
        if (child.error || child.status !== 0) {
            console.error(
                `Error packing ${dir_name} with gzip:`,
                child.error || `Exited with code ${child.status}`,
            );
            throw new Error(`Failed to pack ${dir_name} with gzip`);
        }
        fs.unlinkSync(intermediateTar);
    }
    console.log(`Output file: ${outputFile}`);
    return outputFile;
};
// pack each artifact directory (only when artifacts-path is set,
// otherwise the workspace root would be packed)
const packedFiles = [];
if (artifactsPath && fs.existsSync(artifactsPath)) {
    for (const file of fs.readdirSync(artifactsPath)) {
        // check if the file is a directory
        const filePath = path.join(artifactsPath, file);
        if (!fs.statSync(filePath).isDirectory()) {
            continue;
        }
        const outputFile = packDir(file);
        if (!outputFile) {
            continue;
        }
        packedFiles.push(outputFile);
    }
} else {
    console.log("No artifacts path to pack");
}

// expand pass-through files, which can be globs relative to the workspace
const GLOB_CHARS = /[*?[\]{}]/;
const passThroughFiles = [];
const filePatterns = (MONODEV_RELEASE_FILES || "").split(/\s+/).filter(Boolean);
for (const pattern of filePatterns) {
    let matches;
    if (GLOB_CHARS.test(pattern)) {
        if (typeof fs.globSync !== "function") {
            throw new Error(
                `Node ${process.version} does not support fs.globSync, cannot expand: ${pattern}`,
            );
        }
        matches = fs
            .globSync(pattern, { cwd: workspace })
            .map((file) => path.resolve(workspace, file))
            .filter((file) => fs.statSync(file).isFile())
            .sort();
    } else {
        matches = [path.resolve(workspace, pattern)];
        if (!fs.existsSync(matches[0])) {
            matches = [];
        }
    }
    if (!matches.length) {
        throw new Error(`No files matched: ${pattern}`);
    }
    console.log(`Pass-through files for ${pattern}:`);
    for (const file of matches) {
        console.log(`  ${file}`);
    }
    passThroughFiles.push(...matches);
}

const releaseFiles = [...new Set([...packedFiles, ...passThroughFiles])];
const signatureFiles = hasMinisignKey ? releaseFiles.map((file) => `${file}.sig`) : [];
const uploadFiles = [...releaseFiles, ...signatureFiles];

writeGitHubOutput({
    release_files: releaseFiles.join("\n"),
    signature_files: signatureFiles.join("\n"),
    upload_files: uploadFiles.join("\n"),
});
