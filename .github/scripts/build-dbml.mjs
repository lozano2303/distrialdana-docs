// Arma el modelo completo del sistema a partir de los 11 modelos de 06-data/models y lo valida.
//
//   node .github/scripts/build-dbml.mjs           → escribe 06-data/models/00-full-system.dbml
//   node .github/scripts/build-dbml.mjs --check   → valida y falla si el archivo no está al día
//
// Necesita @dbml/core. Se instala aparte, sin package.json en el repositorio:
//   npm install --prefix <carpeta> @dbml/core@11.1.0
// y se indica la carpeta con la variable DBML_TOOLS (por defecto .github/.tools, ignorada por git).
//
// Qué hace:
//   1. Valida cada modelo con el parser de DBML.
//   2. Junta las tablas y enums de los 11 en un solo archivo, sin el encabezado ni el Project de cada uno.
//   3. Agrupa las tablas de cada módulo con un TableGroup del color de su tipo (núcleo, soporte, genérico).
//   4. Convierte las referencias entre módulos (sin llave foránea, ver modeling-conventions.md) en
//      relaciones grises. Las saca de la nota de cada columna: "app_user_id de security" o
//      "Archivo en storage, sin llave foránea". Los campos *_by sin nota son el usuario de security.
//      Falla si una apunta a algo que no existe.
//   5. Valida el resultado y, con --check, lo compara con el archivo guardado.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const root = resolve(import.meta.dirname, '..', '..');
const modelsDir = join(root, '06-data', 'models');
const outName = '00-full-system.dbml';
const outPath = join(modelsDir, outName);
const check = process.argv.includes('--check');

const toolsDir = resolve(root, process.env.DBML_TOOLS ?? '.github/.tools');
const require = createRequire(join(toolsDir, 'package.json'));
let Parser;
try {
  ({ Parser } = require('@dbml/core'));
} catch {
  console.error(`No se encontró @dbml/core en ${toolsDir}. Instálalo con:\n  npm install --prefix "${toolsDir}" @dbml/core@11.1.0`);
  process.exit(2);
}

// Tipo de cada módulo, igual que en 02-domain/domain-map.md.
const KIND = {
  quotes: 'core', catalog: 'core',
  customers: 'support', merchandising: 'support', purchasing: 'support', customer_service: 'support',
  security: 'generic', erp_integration: 'generic', notifications: 'generic', storage: 'generic', locations: 'generic',
};
const COLOR = { core: '#1E40AF', support: '#0F766E', generic: '#6B7280' };
const KIND_LABEL = { core: 'núcleo', support: 'soporte', generic: 'genérico' };
const CROSS_COLOR = '#9CA3AF';
const MODULES = Object.keys(KIND);
const modAlt = MODULES.join('|');

const errors = [];
const parse = (text, name) => {
  try {
    return new Parser().parse(text, 'dbmlv2');
  } catch (e) {
    const diags = e.diags ?? [e];
    for (const d of diags) {
      const loc = d.location?.start ? `:${d.location.start.line}:${d.location.start.column}` : '';
      errors.push(`${name}${loc} — ${d.message ?? String(d)}`);
    }
    return null;
  }
};

const files = readdirSync(modelsDir).filter((f) => /^\d{2}-.+\.dbml$/.test(f) && f !== outName).sort();

const modules = [];
for (const file of files) {
  const text = readFileSync(join(modelsDir, file), 'utf8').replace(/\r\n/g, '\n');
  const db = parse(text, `06-data/models/${file}`);
  const title = text.match(/^\/\/ Módulo \d+: (.+)$/m)?.[1] ?? file;
  if (!db) continue;
  const tables = db.schemas.flatMap((s) => s.tables.map((t) => ({ schema: s.name, table: t })));
  const schema = tables[0]?.schema;
  if (!MODULES.includes(schema)) errors.push(`${file} — el schema "${schema}" no es un módulo conocido`);
  // Cuerpo: sin el bloque de comentarios del encabezado ni el Project.
  const body = text
    .replace(/^(\/\/.*\n)+\n*/, '')
    .replace(/^Project\s+\w+\s*\{[\s\S]*?\n\}\n*/m, '')
    .trimEnd();
  modules.push({ file, title, schema, tables, body });
}

// Llave primaria de cada tabla: schema.tabla → columna.
const pkOf = new Map();
for (const m of modules) {
  for (const { schema, table } of m.tables) {
    const pk = table.fields.filter((f) => f.pk).map((f) => f.name);
    if (pk.length === 1) pkOf.set(`${schema}.${table.name}`, pk[0]);
  }
}
const findTarget = (module, column) => {
  const inModule = [...pkOf].filter(([k]) => k.startsWith(`${module}.`));
  let hits = inModule.filter(([, pk]) => pk === column);
  if (hits.length === 0) {
    // document_file_id → stored_file_id: misma terminación de dos palabras.
    const tail = column.split('_').slice(-2).join('_');
    hits = inModule.filter(([, pk]) => pk.endsWith(`_${tail}`) || pk === tail);
  }
  // Varias tablas comparten la llave (presentation y presentation_stock): gana la que se llama como ella.
  if (hits.length > 1) hits = hits.filter(([k, pk]) => k === `${module}.${pk.replace(/_id$/, '')}`);
  return hits.length === 1 ? { table: hits[0][0], column: hits[0][1] } : null;
};

const crossRefs = [];
for (const m of modules) {
  for (const { schema, table } of m.tables) {
    for (const f of table.fields) {
      if ((f.endpoints && f.endpoints.length) || !/_id$|_by$/.test(f.name)) continue;
      const note = f.note ?? '';
      let module; let column;
      const byName = note.match(new RegExp(`\\b([a-z_]+_id) de (${modAlt})\\b`));
      const byPlace = note.match(new RegExp(`\\b(?:de|en) (${modAlt})\\b`));
      if (byName && byName[2] !== schema) [, column, module] = byName;
      else if (byPlace && byPlace[1] !== schema && /_id$/.test(f.name)) [module, column] = [byPlace[1], f.name];
      // Convención de modeling-conventions.md: los campos *_by son el app_user_id de quien lo hizo.
      else if (/_by$/.test(f.name) && f.type?.type_name === 'uuid' && schema !== 'security') [module, column] = ['security', 'app_user_id'];
      else continue;
      const target = findTarget(module, column);
      const from = `${schema}.${table.name}.${f.name}`;
      if (!target) {
        errors.push(`${m.file} — ${from} dice que viene de ${module} (${column}), pero no hay una tabla de ${module} con esa llave`);
        continue;
      }
      crossRefs.push({ from, to: `${target.table}.${target.column}`, fromModule: schema, toModule: module });
    }
  }
}

// Ordenadas por módulo de origen (en el orden de los archivos) y luego por destino.
const order = new Map(modules.map((m, i) => [m.schema, i]));
crossRefs.sort((a, b) => order.get(a.fromModule) - order.get(b.fromModule)
  || order.get(a.toModule) - order.get(b.toModule) || a.from.localeCompare(b.from));

const lines = [];
lines.push(
  '// =====================================================================',
  '// Distrialdana — Modelo de datos completo',
  '// Los 11 módulos en un solo archivo · Motor: PostgreSQL 18',
  '//',
  '// ARCHIVO GENERADO: no se edita a mano. Se cambia el modelo del módulo y se vuelve a generar con',
  '//   node .github/scripts/build-dbml.mjs',
  '// El workflow docs falla si este archivo no coincide con los 11 modelos.',
  '//',
  '// Para la vista general. El detalle, las reglas y las decisiones de cada tabla están en el',
  '// encabezado del modelo de su módulo (06-data/models/NN-modulo.dbml).',
  '//',
  '// Colores de los grupos: azul = núcleo, verde = soporte, gris = genérico (02-domain/domain-map.md).',
  '// Líneas grises: referencias entre módulos. NO son llaves foráneas en la base: cada módulo guarda',
  '// solo el identificador y nunca lee las tablas de otro (RNF-MAN-01, modeling-conventions.md).',
  '//',
  '// Se puede pegar en https://dbdiagram.io para ver el diagrama.',
  '// =====================================================================',
  '',
  'Project distrialdana {',
  "  database_type: 'PostgreSQL'",
  "  Note: 'Plataforma Distrialdana, fase 2. Modelo completo: los 11 módulos.'",
  '}',
  '',
);
for (const m of modules) {
  lines.push(
    '// #####################################################################',
    `// ${m.title} — ${m.file}`,
    '// #####################################################################',
    '',
    m.body,
    '',
  );
}
lines.push(
  '// #####################################################################',
  '// Grupos por módulo',
  '// #####################################################################',
  '',
);
for (const m of modules) {
  const kind = KIND[m.schema];
  lines.push(`TableGroup ${m.schema} [color: ${COLOR[kind]}, note: '${m.title.replace(/'/g, "\\'")}. Módulo ${KIND_LABEL[kind]}']  {`);
  for (const { schema, table } of m.tables) lines.push(`  ${schema}.${table.name}`);
  lines.push('}', '');
}
lines.push(
  '// #####################################################################',
  `// Referencias entre módulos (${crossRefs.length}), sin llave foránea`,
  '// #####################################################################',
  '',
);
let last = '';
for (const r of crossRefs) {
  const key = `${r.fromModule} → ${r.toModule}`;
  if (key !== last) {
    if (last) lines.push('');
    lines.push(`// ${key}`);
    last = key;
  }
  lines.push(`Ref: ${r.from} > ${r.to} [color: ${CROSS_COLOR}]`);
}
const output = lines.join('\n') + '\n';

parse(output, `06-data/models/${outName} (generado)`);

const tableCount = modules.reduce((n, m) => n + m.tables.length, 0);
if (errors.length) {
  for (const e of errors) console.error(`::error::${e}`);
  console.error(`\n${errors.length} problema(s).`);
  process.exit(1);
}

if (check) {
  const saved = existsSync(outPath) ? readFileSync(outPath, 'utf8').replace(/\r\n/g, '\n') : '';
  if (saved !== output) {
    console.error(`::error file=06-data/models/${outName}::No coincide con los 11 modelos. Vuelve a generarlo con: node .github/scripts/build-dbml.mjs`);
    process.exit(1);
  }
  console.log(`${modules.length} modelos válidos; el modelo completo (${tableCount} tablas, ${crossRefs.length} referencias entre módulos) está al día.`);
} else {
  writeFileSync(outPath, output, 'utf8');
  console.log(`Escrito 06-data/models/${outName}: ${modules.length} modelos, ${tableCount} tablas, ${crossRefs.length} referencias entre módulos.`);
}
