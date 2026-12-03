import { type Void } from "./result.ts";
export declare const executeVitestShim: () => Void<string>;
export declare const executeVitest: (cwd: string, args: string[]) => Void<string>;
export declare const executeViteShim: () => Void<string>;
export declare const executeVite: (cwd: string, args: string[]) => Void<string>;
export declare const executeOxlint: (cwd: string, args: string[]) => Void<string>;
export declare const executeESLint: (cwd: string, args: string[]) => Void<string>;
export declare const executeTscShim: () => Void<string>;
export declare const executeTsc: (cwd: string, args: string[]) => Void<string>;
export declare const executeTsgoLintShim: () => Void<string>;
export declare const executeTsgoLint: (cwd: string, args: string[]) => Void<string>;
interface ExecutePackageBinOptions {
    exit?: boolean;
    isJs?: boolean;
}
/** execute binary from mono-dev's node_modules */
export declare const executePackageBin: (binName: string, binPath: string, cwd: string, args: string[], options: ExecutePackageBinOptions) => Void<string>;
/** execute a program on the system (i.e. in PATH) */
export declare const executeSystemProgram: (bin: string, cwd: string, args: string[]) => Promise<Void<string>>;
export {};
