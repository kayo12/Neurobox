// Monta a pasta www/ (o que vai dentro do app) a partir do index.html da raiz.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = new URL('../', import.meta.url);
const www = fileURLToPath(new URL('www/', raiz));

rmSync(www, { recursive: true, force: true });
mkdirSync(www);
for (const item of ['index.html', 'fonts']) {
  cpSync(fileURLToPath(new URL(item, raiz)), www + item, { recursive: true });
}
