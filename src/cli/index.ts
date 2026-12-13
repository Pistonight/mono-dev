import { getMonodevVersion, logError } from "#util";

export const main = async (args: string[]): Promise<never> => {
    if (!args.length) {
        logHelp();
        process.exit(0);
    }

    const [command, ...rest] = args;
    switch (command) {
        case "help":
        case "--help":
        case "?":
        case "-h": {
            logHelp();
            return process.exit(0);
        }
        case "version": {
            console.log("mono-dev " + getMonodevVersion());
            return process.exit(0);
        }
        case "config": {
            const { runCheck } = await import("./check.ts");
            return process.exit(await runCheck(["--config-only"]));
        }
        case "check": {
            const { runCheck } = await import("./check.ts");
            return process.exit(await runCheck(rest));
        }
        case "build": {
            const { runBuild } = await import("./build.ts");
            return process.exit(await runBuild());
        }
        case "test": {
            const { runTest } = await import("./vitest.ts");
            return process.exit(await runTest(rest));
        }
        case "doc": {
            const { runDoc } = await import("./doc.ts");
            return process.exit(await runDoc(rest));
        }
        case "taskfile": {
            const { runTaskfile } = await import("./taskfile.ts");
            return process.exit(runTaskfile());
        }
        case "publish": {
            if (!rest.includes("--skip-build")) {
                const { runBuild } = await import("./build.ts");
                const buildErrorCode = await runBuild();
                if (buildErrorCode) {
                    process.exit(buildErrorCode);
                }
            }
            const { runPublish } = await import("./publish.ts");
            return process.exit(await runPublish(rest));
        }
    }

    logError("unknown command " + command);
    logHelp();
    process.exit(1);
};

const logHelp = () => {
    console.log(`mono-dev CLI
  config           Generate typeck and eslint config, for language servers
  check [-f]       Run typeck, prettier, eslint
  build            Build library (for bundling app run vite directly)
  test  ARGS...    Run test (with vitest)
  doc   [--json]   Build documentation 
  taskfile         Fixup taskfiles
  publish [-n]     Publish the package (-n for dry-run)
  version          Print the version
`);
};
