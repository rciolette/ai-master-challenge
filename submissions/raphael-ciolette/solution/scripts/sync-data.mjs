// Copia os JSON gerados pelo scoring (Python) para dentro do app.
import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "data", "processed");
const dst = join(here, "..", "src", "data");
mkdirSync(dst, { recursive: true });
const files = [
  "leads.json", "leads_accounts.json", // saída do score.py (referência e paridade)
  "deals.json", "team.json", "products.json", "accounts.json", "scoring-config.json", // seed do app
];
for (const f of files) cpSync(join(src, f), join(dst, f));
console.log("dados sincronizados em src/data/");
