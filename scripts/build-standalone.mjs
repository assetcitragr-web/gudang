import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
const js = fs.readFileSync(path.join(root, "app.js"), "utf8");

const mandiri = html
  .replace('<link rel="stylesheet" href="styles.css">', `<style>\n${css}\n</style>`)
  .replace(
    '<script src="app.js"></script>',
    `<script>window.UJI_COBA_MANDIRI = true;</script>\n<script>\n${js}\n</script>`
  );

const tujuan = path.join(root, "uji-coba-qc-packing.html");
fs.writeFileSync(tujuan, mandiri);
console.log(`Wrote ${tujuan}`);
