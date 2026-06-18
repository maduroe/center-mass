import { cpSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const standaloneRoot = path.join(root, ".next", "standalone");
const serverPath = path.join(standaloneRoot, "server.js");

process.env.DATABASE_PATH ??= path.join(root, "data", "center-mass.db");

if (!existsSync(serverPath)) {
  console.error("No production build found. Run `npm run build` first.");
  process.exit(1);
}

const assets = [
  [path.join(root, "public"), path.join(standaloneRoot, "public")],
  [
    path.join(root, ".next", "static"),
    path.join(standaloneRoot, ".next", "static"),
  ],
];

for (const [source, destination] of assets) {
  if (existsSync(source)) {
    mkdirSync(path.dirname(destination), { recursive: true });
    cpSync(source, destination, { recursive: true });
  }
}

await import(pathToFileURL(serverPath).href);
