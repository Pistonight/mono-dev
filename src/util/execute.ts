import fs from "node:fs";
import path from "node:path";
import url from "node:url";
import process from "node:process";
import child_process from "node:child_process";

import { MONO_DEV_PATH } from "./misc.ts";
import { errstr, type Void } from "./result.ts";

export const executeVitestShim = (): Void<string> => {
    return executePackageBin("vitest", "vitest/vitest.mjs", process.cwd(), process.argv.slice(2), {
        exit: true,
    });
};
export const executeVitest = (cwd: string, args: string[]): Void<string> => {
    return executePackageBin("vitest", "vitest/vitest.mjs", cwd, args, {});
};
export const executeViteShim = (): Void<string> => {
    return executePackageBin("vite", "vite/bin/vite.js", process.cwd(), process.argv.slice(2), {
        exit: true,
    });
};
export const executeVite = (cwd: string, args: string[]): Void<string> => {
    return executePackageBin("vite", "vite/bin/vite.js", cwd, args, {});
};
export const executeOxlint = (cwd: string, args: string[]): Void<string> => {
    return executePackageBin("oxlint", "oxlint/bin/oxlint", cwd, args, {});
};
export const executeESLint = (cwd: string, args: string[]): Void<string> => {
    return executePackageBin("eslint", "eslint/bin/eslint.js", cwd, args, {});
};

// mono-dev still uses ts-preview since tsc6 is needed for typedoc
export const executeTscShim = (): Void<string> => {
    return executePackageBin(
        "tsgo",
        "@typescript/native-preview/bin/tsgo",
        process.cwd(),
        process.argv.slice(2),
        { exit: true },
    );
};
export const executeTsc = (cwd: string, args: string[]): Void<string> => {
    return executePackageBin("tsgo", "@typescript/native-preview/bin/tsgo", cwd, args, {});
};

export const executeTsgoLintShim = (): Void<string> => {
    return executeProgram(resolveTsgoLint(), process.cwd(), process.argv.slice(2), { exit: true });
};
export const executeTsgoLint = (cwd: string, args: string[]): Void<string> => {
    let exePath: string;
    try {
        exePath = resolveTsgoLint();
    } catch (e) {
        return { err: `failed to resolve tsgolint: ${errstr(e)}` };
    }
    return executeProgram(exePath, cwd, args, {});
};
const resolveTsgoLint = (): string => {
    // REFERENCE=oxlint-tsgolint/bin/tsgolint.js
    const p = import.meta.resolve(
        `@oxlint-tsgolint/${process.platform}-${process.arch}/tsgolint${process.platform === "win32" ? ".exe" : ""}`,
    );
    return url.fileURLToPath(p);
};

interface ExecutePackageBinOptions {
    exit?: boolean;
    isJs?: boolean;
}

/** execute binary from mono-dev's node_modules */
export const executePackageBin = (
    binName: string,
    binPath: string,
    cwd: string,
    args: string[],
    options: ExecutePackageBinOptions,
): Void<string> => {
    const { exit = false, isJs = true } = options;
    // try the pnpm install first since that's what the downstream projects use
    let binResolved = path.resolve(MONO_DEV_PATH, "..", binPath);
    if (!fs.existsSync(binResolved)) {
        binResolved = path.join(MONO_DEV_PATH, "node_modules", binPath);
    }
    if (isJs) {
        return executeProgram(process.execPath, cwd, [binResolved, ...args], { binName });
    }
    return executeProgram(binResolved, cwd, args, { exit, binName });
};

/** execute a program on the system (i.e. in PATH) */
export const executeSystemProgram = async (
    bin: string,
    cwd: string,
    args: string[],
): Promise<Void<string>> => {
    const originalBin = bin;
    if (process.platform === "win32" && !bin.toLowerCase().endsWith(".exe")) {
        bin += ".exe";
    }
    if (fs.existsSync(bin)) {
        // if bin exists in the current directory, it's likely not what
        // we want to execute, so we find it in path
        const { default: which } = await import("which");
        try {
            bin = await which(bin);
        } catch {
            // try .cmd
            if (process.platform === "win32") {
                try {
                    bin = await which(originalBin + ".cmd");
                } catch {
                    return { err: `executable ${bin} not found on the system!` };
                }
            } else {
                return { err: `executable ${bin} not found on the system!` };
            }
        }
    }
    return executeProgram(bin, cwd, args, {});
};

const executeProgram = (
    bin: string,
    cwd: string,
    args: string[],
    {
        exit = false,
        binName,
    }: {
        exit?: boolean;
        binName?: string;
    },
): Void<string> => {
    if (!binName) {
        binName = path.basename(bin);
    }
    if (process.platform === "win32" && bin.endsWith(".cmd")) {
        const child = child_process.spawnSync(`"${bin}"`, args, {
            stdio: "inherit",
            cwd,
            shell: true,
        });
        return handleChild(binName, child, exit);
    } else {
        const child = child_process.spawnSync(bin, args, { cwd, stdio: "inherit" });
        return handleChild(binName, child, exit);
    }
};

const handleChild = (
    binName: string,
    child: ReturnType<typeof child_process.spawnSync>,
    exit: boolean = false,
): Void<string> => {
    // for some reason node doesn't throw here...
    // so we have to check the error manually
    if (child.error) {
        const message = `spawn failed: ${errstr(child.error)}`;
        if (exit) {
            throw new Error(message);
        }
        return { err: message };
    }
    if (child.status) {
        if (exit) {
            process.exitCode = child.status;
        }
        return { err: `'${binName}' exited with status: ${child.status}` };
    }
    return {};
};
