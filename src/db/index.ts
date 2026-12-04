/**
 * @license
 * Akhanei (এখানেই) — Persistent SQLite Database Initialization (Node 22 node:sqlite)
 */

import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createSqliteDb, ensureSqliteTables } from './sqlite-orm.ts';
import * as schema from './schema.ts';

declare global {
  var _akhaneiSqlite: DatabaseSync | undefined;
}

const dataDir = path.resolve(process.cwd(), 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbFile = path.join(dataDir, 'akhanei.db');

if (!global._akhaneiSqlite) {
  global._akhaneiSqlite = new DatabaseSync(dbFile);
  ensureSqliteTables(global._akhaneiSqlite, schema);
}

export const sqlite = global._akhaneiSqlite;
export const db = createSqliteDb(sqlite);
