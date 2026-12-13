// for some reason .ts imports works even when the file is .js
// which is good, lol
import { configure } from "./src/config/configure_lib_build.ts";

export default configure({
    build: {
        rolldownOptions: {
            output: {
                // generate files without hash to minimize diffs
                // when publishing through git
                chunkFileNames: ({ facadeModuleId, moduleIds }) => {
                    if (
                        facadeModuleId?.includes("typedoc-theme-oxide") ||
                        moduleIds.some((x) => x.includes("typedoc-theme-oxide"))
                    ) {
                        return "vendored/typedoc-theme-oxide/dist/plugin/index.js";
                    }
                    return "[name].js";
                },
            },
        },
    },
    test: {
        passWithNoTests: true,
    },
});
