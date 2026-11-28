// Copia os JSON gerados pelo scoring (Python) para dentro do app.
import { cpSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "data", "processed");
const dst = join(here, "..", "src", "data");
mkdirSync(dst, { recursive: true });
for (const f of ["leads.json", "leads_accounts.json"]) cpSync(join(src, f), join(dst, f));
console.log("dados sincronizados em src/data/");
