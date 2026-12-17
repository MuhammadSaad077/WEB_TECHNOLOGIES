const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "../react-app");
const output = path.join(root, "dist/index.html");
const inputs = ["index.html", "vite.config.js", "package.json", "../package-lock.json",
  ...fs.readdirSync(path.join(root, "src"), { recursive: true }).map(file => path.join("src", file))];
if (!fs.existsSync(output) || inputs.some(file => fs.statSync(path.join(root, file)).mtimeMs > fs.statSync(output).mtimeMs)) {
  execFileSync(process.execPath, [process.env.npm_execpath, "run", "build"], { stdio: "inherit" });
}
