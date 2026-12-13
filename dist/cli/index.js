import { b as e, g as t } from "../util.js";
// src/cli/index.ts
var n = async (n) => {
	n.length || (r(), process.exit(0));
	let [i, ...a] = n;
	switch (i) {
		case "help":
		case "--help":
		case "?":
		case "-h": return r(), process.exit(0);
		case "version": return console.log("mono-dev " + t()), process.exit(0);
		case "config": {
			let { runCheck: e } = await import("../check.js");
			return process.exit(await e(["--config-only"]));
		}
		case "check": {
			let { runCheck: e } = await import("../check.js");
			return process.exit(await e(a));
		}
		case "build": {
			let { runBuild: e } = await import("../build.js");
			return process.exit(await e());
		}
		case "test": {
			let { runTest: e } = await import("../vitest.js");
			return process.exit(await e(a));
		}
		case "doc": {
			let { runDoc: e } = await import("../doc.js");
			return process.exit(await e(a));
		}
		case "taskfile": {
			let { runTaskfile: e } = await import("../taskfile.js");
			return process.exit(e());
		}
		case "publish": {
			if (!a.includes("--skip-build")) {
				let { runBuild: e } = await import("../build.js"), t = await e();
				t && process.exit(t);
			}
			let { runPublish: e } = await import("../publish.js");
			return process.exit(await e(a));
		}
	}
	e("unknown command " + i), r(), process.exit(1);
}, r = () => {
	console.log("mono-dev CLI\n  config           Generate typeck and eslint config, for language servers\n  check [-f]       Run typeck, prettier, eslint\n  build            Build library (for bundling app run vite directly)\n  test  ARGS...    Run test (with vitest)\n  doc   [--json]   Build documentation \n  taskfile         Fixup taskfiles\n  publish [-n]     Publish the package (-n for dry-run)\n  version          Print the version\n");
};
export { n as main };
