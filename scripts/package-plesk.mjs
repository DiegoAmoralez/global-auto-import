import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const out = join(root, "dist-plesk");
const apiSrc = join(root, "server", "api");
const schemaSrc = join(root, "server", "schema.sql");

if (!existsSync(dist)) {
  console.error("dist/ missing — run npm run build first");
  process.exit(1);
}
if (!existsSync(apiSrc)) {
  console.error("server/api missing");
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(dist, out, { recursive: true });
cpSync(apiSrc, join(out, "api"), { recursive: true });
cpSync(schemaSrc, join(out, "schema.sql"));

const uploads = join(out, "uploads", "cms");
mkdirSync(uploads, { recursive: true });
writeFileSync(join(uploads, ".gitkeep"), "");

// Ensure SPA htaccess exists
const htaccessSrc = join(root, "public", ".htaccess");
if (existsSync(htaccessSrc)) {
  cpSync(htaccessSrc, join(out, ".htaccess"));
}

console.log("Packed → dist-plesk/ (upload contents into Plesk httpdocs)");
console.log("Next: copy api/config.example.php → api/config.php, import schema.sql, chmod uploads");
