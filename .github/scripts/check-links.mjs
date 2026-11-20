// Revisa los enlaces relativos de todos los Markdown del repositorio:
// que el archivo exista y, si el enlace lleva #, que el título exista en ese archivo.
// Los enlaces a internet no se revisan. Uso: node .github/scripts/check-links.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative, extname } from 'node:path';

const root = process.cwd();
const skipDirs = new Set(['.git', 'node_modules']);

function listMarkdown(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return skipDirs.has(name) ? [] : listMarkdown(full);
    return extname(name) === '.md' ? [full] : [];
  });
}

// Quita los bloques de código para no leer enlaces de ejemplo.
function stripCode(text) {
  return text.replace(/^(```|~~~)[\s\S]*?^\1/gm, '').replace(/`[^`\n]*`/g, '');
}

// Anclas como las genera GitHub a partir de los títulos.
const anchorCache = new Map();
function anchorsOf(file) {
  if (anchorCache.has(file)) return anchorCache.get(file);
  const text = readFileSync(file, 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '');
  const seen = new Map();
  const anchors = new Set();
  for (const [, title] of text.matchAll(/^#{1,6}\s+(.+?)\s*#*\s*$/gm)) {
    const base = title
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .replace(/\s/g, '-');
    const n = seen.get(base) ?? 0;
    seen.set(base, n + 1);
    anchors.add(n === 0 ? base : `${base}-${n}`);
  }
  for (const [, id] of text.matchAll(/<a\s+(?:name|id)="([^"]+)"/g)) anchors.add(id);
  anchorCache.set(file, anchors);
  return anchors;
}

const errors = [];
let checked = 0;
for (const file of listMarkdown(root)) {
  const text = stripCode(readFileSync(file, 'utf8'));
  for (const [, rawTarget] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(rawTarget)) continue; // http:, https:, mailto:
    checked++;
    const [pathPart, fragment] = rawTarget.split('#');
    const target = pathPart ? resolve(dirname(file), decodeURI(pathPart)) : file;
    const where = relative(root, file);
    if (!existsSync(target)) {
      errors.push(`${where}: no existe ${rawTarget}`);
      continue;
    }
    if (fragment && extname(target) === '.md') {
      const anchor = decodeURIComponent(fragment).toLowerCase();
      if (!anchorsOf(target).has(anchor)) errors.push(`${where}: no existe el título #${fragment} en ${relative(root, target)}`);
    }
  }
}

if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`\n${errors.length} enlaces rotos de ${checked} revisados.`);
  process.exit(1);
}
console.log(`${checked} enlaces relativos revisados, ninguno roto.`);
