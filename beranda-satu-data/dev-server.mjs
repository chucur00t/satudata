import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { spawn } from "child_process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Force the correct working directory for WSL environments
// This fixes the CMD.EXE UNC path issue where process.cwd()
// defaults to a Windows directory instead of the WSL project root.
process.chdir(__dirname);

const command = process.argv[2] || "dev";
const nextBin = resolve(__dirname, "node_modules", ".bin", "next");

const child = spawn(nextBin, [command, ...process.argv.slice(3)], {
    cwd: __dirname,
    stdio: "inherit",
    env: { ...process.env },
});

child.on("exit", (code) => process.exit(code ?? 0));
