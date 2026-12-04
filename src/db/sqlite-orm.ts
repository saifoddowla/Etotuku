/**
 * @license
 * Akhanei (এখানেই) — Lightweight Drizzle-Compatible SQLite Query Layer (Node 22 node:sqlite)
 */

import { DatabaseSync } from 'node:sqlite';

export type ColumnKind = 'serial' | 'text' | 'int' | 'real' | 'bool' | 'json' | 'timestamp';

export interface ColumnDef<T = any> {
  _isColumn: true;
  _type?: T;
  name: string;
  prop: string;
  tableName: string;
  kind: ColumnKind;
  isPrimaryKey: boolean;
  isUnique: boolean;
  isNotNull: boolean;
  hasDefault: boolean;
  defaultVal: unknown;
  defaultNow: boolean;
}

class ColumnBuilder<T = any, _NotNull extends boolean = false> {
  private meta: Omit<ColumnDef<T>, '_isColumn' | 'prop' | 'tableName' | '_type'>;

  constructor(name: string, kind: ColumnKind) {
    this.meta = {
      name,
      kind,
      isPrimaryKey: false,
      isUnique: false,
      isNotNull: false,
      hasDefault: false,
      defaultVal: null,
      defaultNow: false
    };
  }

  primaryKey(): ColumnBuilder<T, true> {
    this.meta.isPrimaryKey = true;
    this.meta.isNotNull = true;
    return this as unknown as ColumnBuilder<T, true>;
  }
  unique(): this {
    this.meta.isUnique = true;
    return this;
  }
  notNull(): ColumnBuilder<T, true> {
    this.meta.isNotNull = true;
    return this as unknown as ColumnBuilder<T, true>;
  }
  default(val: unknown): ColumnBuilder<T, true> {
    this.meta.hasDefault = true;
    this.meta.defaultVal = val;
    return this as unknown as ColumnBuilder<T, true>;
  }
  defaultNow(): ColumnBuilder<T, true> {
    this.meta.defaultNow = true;
    this.meta.hasDefault = true;
    return this as unknown as ColumnBuilder<T, true>;
  }
  $type<U>(): ColumnBuilder<U, _NotNull> {
    return this as unknown as ColumnBuilder<U, _NotNull>;
  }
  build(prop: string, tableName: string): ColumnDef<_NotNull extends true ? T : T | null> {
    return {
      _isColumn: true,
      ...this.meta,
      prop,
      tableName
    };
  }
}

export const serial = (name: string) => new ColumnBuilder<number>(name, 'serial');
export const text = (name: string) => new ColumnBuilder<string>(name, 'text');
export const integer = (name: string) => new ColumnBuilder<number>(name, 'int');
export const bigint = (name: string, _opts?: { mode: 'number' | 'bigint' }) => new ColumnBuilder<number>(name, 'int');
export const doublePrecision = (name: string) => new ColumnBuilder<number>(name, 'real');
export const boolean = (name: string) => new ColumnBuilder<boolean>(name, 'bool');
export const timestamp = (name: string) => new ColumnBuilder<Date>(name, 'timestamp');
export const jsonb = (name: string) => new ColumnBuilder<any>(name, 'json');

export type InferColumnBuilder<B> = B extends ColumnBuilder<infer T, infer NN>
  ? NN extends true
    ? T
    : T | null
  : any;

export type InferRow<TCols extends Record<string, ColumnBuilder<any, any>>> = {
  [K in keyof TCols]: InferColumnBuilder<TCols[K]>;
};

export interface TableDef<Row = Record<string, any>> {
  _isTable: true;
  _name: string;
  _columns: Record<string, ColumnDef<any>>;
  _byProp: Record<string, ColumnDef<any>>;
  _byDbName: Record<string, ColumnDef<any>>;
  $inferSelect: Row;
}

export function pgTable<TCols extends Record<string, ColumnBuilder<any, any>>>(
  tableName: string,
  builders: TCols
): { [K in keyof TCols]: ColumnDef<InferColumnBuilder<TCols[K]>> } & TableDef<InferRow<TCols>> {
  const cols: Record<string, ColumnDef<any>> = {};
  const byDbName: Record<string, ColumnDef<any>> = {};
  for (const [prop, builder] of Object.entries(builders)) {
    const col = builder.build(prop, tableName);
    cols[prop] = col;
    byDbName[col.name] = col;
  }
  return Object.assign(
    {
      _isTable: true as const,
      _name: tableName,
      _columns: cols,
      _byProp: cols,
      _byDbName: byDbName,
      $inferSelect: {} as InferRow<TCols>
    },
    cols as { [K in keyof TCols]: ColumnDef<InferColumnBuilder<TCols[K]>> }
  );
}

// ---------------------------------------------------------------------------
// Query Expressions (eq, and, or, desc, count, sql)
// ---------------------------------------------------------------------------

export interface ExprNode {
  _isExpr: true;
  build: (params: unknown[]) => string;
}

export function eq(col: ColumnDef<any>, value: unknown): ExprNode {
  return {
    _isExpr: true,
    build(params: unknown[]) {
      if (value === null || value === undefined) {
        return `"${col.name}" IS NULL`;
      }
      params.push(serializeColVal(col, value));
      return `"${col.name}" = ?`;
    }
  };
}

export function and(...conds: (ExprNode | undefined | null | false)[]): ExprNode {
  const active = conds.filter((c): c is ExprNode => Boolean(c && (c as ExprNode)._isExpr));
  return {
    _isExpr: true,
    build(params: unknown[]) {
      if (active.length === 0) return '1=1';
      return '(' + active.map(c => c.build(params)).join(' AND ') + ')';
    }
  };
}

export function or(...conds: (ExprNode | undefined | null | false)[]): ExprNode {
  const active = conds.filter((c): c is ExprNode => Boolean(c && (c as ExprNode)._isExpr));
  return {
    _isExpr: true,
    build(params: unknown[]) {
      if (active.length === 0) return '1=0';
      return '(' + active.map(c => c.build(params)).join(' OR ') + ')';
    }
  };
}

export interface OrderNode {
  _isOrder: true;
  col: ColumnDef<any>;
  dir: 'ASC' | 'DESC';
}

export function desc(col: ColumnDef<any>): OrderNode {
  return { _isOrder: true, col, dir: 'DESC' };
}

export interface CountAgg {
  _isCount: true;
}

export function count(): CountAgg {
  return { _isCount: true };
}

export interface SqlFragment {
  _isSql: true;
  build: (params: unknown[]) => string;
}

export function sql(strings: TemplateStringsArray, ...values: unknown[]): SqlFragment {
  return {
    _isSql: true,
    build(params: unknown[]) {
      let out = '';
      for (let i = 0; i < strings.length; i++) {
        out += strings[i].replace(/\bGREATEST\s*\(/gi, 'MAX(');
        if (i < values.length) {
          const val = values[i];
          if (val && typeof val === 'object' && '_isColumn' in val) {
            out += `"${(val as ColumnDef<any>).name}"`;
          } else {
            params.push(val === undefined ? null : typeof val === 'boolean' ? (val ? 1 : 0) : val);
            out += '?';
          }
        }
      }
      return out;
    }
  };
}

// ---------------------------------------------------------------------------
// Value Serialization & Hydration
// ---------------------------------------------------------------------------

function serializeColVal(col: ColumnDef<any>, val: unknown): string | number | null {
  if (val === undefined || val === null) {
    if (col.defaultNow) return new Date().toISOString();
    if (col.hasDefault && col.defaultVal !== undefined && col.defaultVal !== null) {
      if (col.kind === 'json') return JSON.stringify(col.defaultVal);
      if (col.kind === 'bool') return col.defaultVal ? 1 : 0;
      return col.defaultVal as string | number;
    }
    return null;
  }
  if (col.kind === 'bool') return val ? 1 : 0;
  if (col.kind === 'json') return typeof val === 'string' ? val : JSON.stringify(val);
  if (col.kind === 'timestamp') {
    if (val instanceof Date) return val.toISOString();
    return String(val);
  }
  if (col.kind === 'int' || col.kind === 'real' || col.kind === 'serial') {
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }
  return String(val);
}

function hydrateRow<T = Record<string, any>>(table: TableDef<T>, raw: Record<string, unknown> | undefined): T | undefined {
  if (!raw) return undefined;
  const out: Record<string, unknown> = {};
  for (const [prop, col] of Object.entries(table._byProp)) {
    const val = raw[col.name];
    if (val === null || val === undefined) {
      if (col.kind === 'json') out[prop] = Array.isArray(col.defaultVal) ? [] : col.defaultVal ?? null;
      else if (col.kind === 'bool') out[prop] = Boolean(col.defaultVal);
      else out[prop] = null;
      continue;
    }
    if (col.kind === 'bool') {
      out[prop] = Boolean(val);
    } else if (col.kind === 'json') {
      if (typeof val === 'string') {
        try {
          out[prop] = JSON.parse(val);
        } catch {
          out[prop] = col.defaultVal ?? [];
        }
      } else {
        out[prop] = val;
      }
    } else if (col.kind === 'int' || col.kind === 'real' || col.kind === 'serial') {
      out[prop] = Number(val);
    } else if (col.kind === 'timestamp') {
      out[prop] = val instanceof Date ? val : new Date(String(val));
    } else {
      out[prop] = val;
    }
  }
  return out as T;
}

// ---------------------------------------------------------------------------
// Schema DDL Generator
// ---------------------------------------------------------------------------

export function ensureSqliteTables(sqlite: DatabaseSync, tables: Record<string, unknown>): void {
  sqlite.exec('PRAGMA journal_mode = WAL;');
  sqlite.exec('PRAGMA foreign_keys = OFF;');

  for (const maybeTable of Object.values(tables)) {
    if (!maybeTable || typeof maybeTable !== 'object' || !('_isTable' in maybeTable)) continue;
    const table = maybeTable as TableDef<any>;
    const colDefs: string[] = [];
    const uniqueCols: ColumnDef<any>[] = [];

    for (const col of Object.values(table._columns)) {
      if (col.isPrimaryKey && col.kind === 'serial') {
        colDefs.push(`"${col.name}" INTEGER PRIMARY KEY AUTOINCREMENT`);
        continue;
      }
      const sqlType =
        col.kind === 'int' || col.kind === 'bool' || col.kind === 'serial'
          ? 'INTEGER'
          : col.kind === 'real'
          ? 'REAL'
          : 'TEXT';
      let line = `"${col.name}" ${sqlType}`;
      if (col.isPrimaryKey) line += ' PRIMARY KEY';
      if (col.isUnique) uniqueCols.push(col);
      colDefs.push(line);
    }

    sqlite.exec(`CREATE TABLE IF NOT EXISTS "${table._name}" (${colDefs.join(', ')});`);
    for (const uc of uniqueCols) {
      sqlite.exec(`CREATE UNIQUE INDEX IF NOT EXISTS "idx_${table._name}_${uc.name}" ON "${table._name}"("${uc.name}");`);
    }

    // Ensure any newly added columns exist on existing DBs
    const existingInfo = sqlite.prepare(`PRAGMA table_info("${table._name}")`).all() as { name: string }[];
    const existingNames = new Set(existingInfo.map(c => c.name));
    for (const col of Object.values(table._columns)) {
      if (!existingNames.has(col.name)) {
        const sqlType =
          col.kind === 'int' || col.kind === 'bool' || col.kind === 'serial'
            ? 'INTEGER'
            : col.kind === 'real'
            ? 'REAL'
            : 'TEXT';
        sqlite.exec(`ALTER TABLE "${table._name}" ADD COLUMN "${col.name}" ${sqlType};`);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Drizzle-Compatible Query Builder Types & Database Adapter
// ---------------------------------------------------------------------------

type InferProjectionItem<Item> = Item extends CountAgg
  ? number
  : Item extends ColumnDef<infer T>
  ? T
  : any;

type InferProjectionRow<P extends Record<string, ColumnDef<any> | CountAgg>> = {
  [K in keyof P]: InferProjectionItem<P[K]>;
};

export interface SelectChain<TRow> extends PromiseLike<TRow[]> {
  where(cond: ExprNode | undefined): SelectChain<TRow>;
  orderBy(...cols: (ColumnDef<any> | OrderNode)[]): SelectChain<TRow>;
  limit(n: number): SelectChain<TRow>;
}

export interface SelectStarter<P extends Record<string, ColumnDef<any> | CountAgg> | undefined> {
  from<TTable extends TableDef<any>>(
    table: TTable
  ): SelectChain<
    P extends Record<string, ColumnDef<any> | CountAgg> ? InferProjectionRow<P> : TTable['$inferSelect']
  >;
}

export interface InsertChain<TRow> extends PromiseLike<TRow[]> {
  values(val: Record<string, unknown> | Record<string, unknown>[]): InsertChain<TRow>;
  onConflictDoNothing(): InsertChain<TRow>;
  onConflictDoUpdate(opts: {
    target: ColumnDef<any> | ColumnDef<any>[];
    set: Record<string, unknown>;
  }): InsertChain<TRow>;
  returning(_projection?: Record<string, ColumnDef<any>>): InsertChain<TRow>;
}

export interface UpdateChain<TRow> extends PromiseLike<TRow[]> {
  set(obj: Record<string, unknown>): UpdateChain<TRow>;
  where(cond: ExprNode | undefined): UpdateChain<TRow>;
  returning(_projection?: Record<string, ColumnDef<any>>): UpdateChain<TRow>;
}

export interface DeleteChain<TRow> extends PromiseLike<TRow[]> {
  where(cond: ExprNode | undefined): DeleteChain<TRow>;
  returning(_projection?: Record<string, ColumnDef<any>>): DeleteChain<TRow>;
}

export interface DbEngine {
  select(): SelectStarter<undefined>;
  select<P extends Record<string, ColumnDef<any> | CountAgg>>(projection: P): SelectStarter<P>;
  insert<TTable extends TableDef<any>>(table: TTable): InsertChain<TTable['$inferSelect']>;
  update<TTable extends TableDef<any>>(table: TTable): UpdateChain<TTable['$inferSelect']>;
  delete<TTable extends TableDef<any>>(table: TTable): DeleteChain<TTable['$inferSelect']>;
  transaction<R>(fn: (tx: DbEngine) => Promise<R>): Promise<R>;
}

export function createSqliteDb(sqlite: DatabaseSync): DbEngine {
  let txQueue = Promise.resolve();

  const buildOrderSql = (orders: (ColumnDef<any> | OrderNode)[]) => {
    if (!orders.length) return '';
    return (
      ' ORDER BY ' +
      orders
        .map(o => {
          if ('_isOrder' in o) return `"${o.col.name}" ${o.dir}`;
          return `"${o.name}" ASC`;
        })
        .join(', ')
    );
  };

  const makeEngine = (): DbEngine => ({
    select(projection?: Record<string, ColumnDef<any> | CountAgg>): SelectStarter<any> {
      let targetTable: TableDef<any> | null = null;
      let whereExpr: ExprNode | undefined;
      let orderCols: (ColumnDef<any> | OrderNode)[] = [];
      let limitVal: number | null = null;

      const execSelect = async (): Promise<any[]> => {
        if (!targetTable) throw new Error('No table selected in db.select()');
        const params: unknown[] = [];

        const isCountQuery =
          projection &&
          Object.values(projection).some(v => v && typeof v === 'object' && '_isCount' in v);

        let selectClause = '*';
        if (projection && !isCountQuery) {
          selectClause = Object.entries(projection)
            .map(([alias, col]) => `"${(col as ColumnDef<any>).name}" AS "${alias}"`)
            .join(', ');
        } else if (projection && isCountQuery) {
          selectClause = Object.entries(projection)
            .map(([alias, item]) => {
              if ('_isCount' in item) return `COUNT(*) AS "${alias}"`;
              return `"${(item as ColumnDef<any>).name}" AS "${alias}"`;
            })
            .join(', ');
        }

        let sqlStr = `SELECT ${selectClause} FROM "${targetTable._name}"`;
        if (whereExpr) sqlStr += ` WHERE ${whereExpr.build(params)}`;
        if (!isCountQuery && orderCols.length > 0) sqlStr += buildOrderSql(orderCols);
        if (!isCountQuery && limitVal !== null) sqlStr += ` LIMIT ${limitVal}`;

        const rows = sqlite.prepare(sqlStr).all(...(params as any[])) as Record<string, unknown>[];
        if (isCountQuery) {
          return rows.map(r => {
            const o: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(r)) o[k] = Number(v);
            return o;
          });
        }
        if (projection) {
          return rows.map(r => {
            const o: Record<string, unknown> = {};
            for (const [alias, col] of Object.entries(projection)) {
              const c = col as ColumnDef<any>;
              const rawV = r[alias];
              if (c.kind === 'bool') o[alias] = rawV === null || rawV === undefined ? false : Boolean(rawV);
              else if (c.kind === 'json') {
                try {
                  o[alias] = typeof rawV === 'string' ? JSON.parse(rawV) : rawV ?? [];
                } catch {
                  o[alias] = [];
                }
              } else if (c.kind === 'int' || c.kind === 'real' || c.kind === 'serial') {
                o[alias] = rawV === null || rawV === undefined ? null : Number(rawV);
              } else if (c.kind === 'timestamp') {
                o[alias] = rawV === null || rawV === undefined ? null : new Date(String(rawV));
              } else {
                o[alias] = rawV;
              }
            }
            return o;
          });
        }
        return rows.map(r => hydrateRow(targetTable!, r));
      };

      const chain: SelectChain<any> = {
        where(cond: ExprNode | undefined) {
          whereExpr = cond;
          return chain;
        },
        orderBy(...cols: (ColumnDef<any> | OrderNode)[]) {
          orderCols = cols;
          return chain;
        },
        limit(n: number) {
          limitVal = n;
          return chain;
        },
        then(onfulfilled, onrejected) {
          return execSelect().then(onfulfilled, onrejected);
        }
      };

      return {
        from(table: TableDef<any>) {
          targetTable = table;
          return chain;
        }
      };
    },

    insert<TTable extends TableDef<any>>(table: TTable): InsertChain<TTable['$inferSelect']> {
      let rowsToInsert: Record<string, unknown>[] = [];
      let conflictMode: 'none' | 'nothing' | 'update' = 'none';
      let conflictTargetCols: ColumnDef<any>[] = [];
      let conflictSet: Record<string, unknown> = {};
      let wantsReturning = false;

      const execInsert = async (): Promise<TTable['$inferSelect'][]> => {
        if (rowsToInsert.length === 0) return [];
        const cols = Object.values(table._columns).filter(c => !(c.isPrimaryKey && c.kind === 'serial'));
        const colNamesSql = cols.map(c => `"${c.name}"`).join(', ');
        const placeholders = cols.map(() => '?').join(', ');

        let sqlStr = `INSERT INTO "${table._name}" (${colNamesSql}) VALUES (${placeholders})`;
        if (conflictMode === 'nothing') {
          sqlStr = `INSERT OR IGNORE INTO "${table._name}" (${colNamesSql}) VALUES (${placeholders})`;
        } else if (conflictMode === 'update' && conflictTargetCols.length > 0) {
          const targetSql = conflictTargetCols.map(c => `"${c.name}"`).join(', ');
          sqlStr = `INSERT INTO "${table._name}" (${colNamesSql}) VALUES (${placeholders}) ON CONFLICT(${targetSql}) DO UPDATE SET `;
        }

        const results: TTable['$inferSelect'][] = [];
        for (const item of rowsToInsert) {
          const params: unknown[] = cols.map(c => serializeColVal(c, item[c.prop]));
          let finalSql = sqlStr;

          if (conflictMode === 'update' && conflictTargetCols.length > 0) {
            const setParts: string[] = [];
            for (const [prop, val] of Object.entries(conflictSet)) {
              const col = table._byProp[prop];
              if (!col) continue;
              if (val && typeof val === 'object' && '_isSql' in val) {
                setParts.push(`"${col.name}" = ${(val as SqlFragment).build(params)}`);
              } else {
                params.push(serializeColVal(col, val));
                setParts.push(`"${col.name}" = ?`);
              }
            }
            if (setParts.length === 0) {
              finalSql = `INSERT OR IGNORE INTO "${table._name}" (${colNamesSql}) VALUES (${placeholders})`;
            } else {
              finalSql += setParts.join(', ');
            }
          }

          if (wantsReturning) {
            const row = sqlite.prepare(`${finalSql} RETURNING *`).get(...(params as any[])) as
              | Record<string, unknown>
              | undefined;
            if (row) results.push(hydrateRow(table, row)!);
          } else {
            sqlite.prepare(finalSql).run(...(params as any[]));
          }
        }
        return results;
      };

      const chain: InsertChain<TTable['$inferSelect']> = {
        values(val) {
          rowsToInsert = Array.isArray(val) ? val : [val];
          return chain;
        },
        onConflictDoNothing() {
          conflictMode = 'nothing';
          return chain;
        },
        onConflictDoUpdate(opts) {
          conflictMode = 'update';
          conflictTargetCols = Array.isArray(opts.target) ? opts.target : [opts.target];
          conflictSet = opts.set || {};
          return chain;
        },
        returning() {
          wantsReturning = true;
          return chain;
        },
        then(onfulfilled, onrejected) {
          return execInsert().then(onfulfilled, onrejected);
        }
      };
      return chain;
    },

    update<TTable extends TableDef<any>>(table: TTable): UpdateChain<TTable['$inferSelect']> {
      let setObj: Record<string, unknown> = {};
      let whereExpr: ExprNode | undefined;
      let wantsReturning = false;

      const execUpdate = async (): Promise<TTable['$inferSelect'][]> => {
        const params: unknown[] = [];
        const setParts: string[] = [];
        for (const [prop, val] of Object.entries(setObj)) {
          if (val === undefined) continue;
          const col = table._byProp[prop];
          if (!col) continue;
          if (val && typeof val === 'object' && '_isSql' in val) {
            setParts.push(`"${col.name}" = ${(val as SqlFragment).build(params)}`);
          } else {
            params.push(serializeColVal(col, val));
            setParts.push(`"${col.name}" = ?`);
          }
        }
        if (setParts.length === 0) return [];
        let sqlStr = `UPDATE "${table._name}" SET ${setParts.join(', ')}`;
        if (whereExpr) sqlStr += ` WHERE ${whereExpr.build(params)}`;
        if (wantsReturning) {
          const rows = sqlite.prepare(`${sqlStr} RETURNING *`).all(...(params as any[])) as Record<
            string,
            unknown
          >[];
          return rows.map(r => hydrateRow(table, r)!);
        }
        sqlite.prepare(sqlStr).run(...(params as any[]));
        return [];
      };

      const chain: UpdateChain<TTable['$inferSelect']> = {
        set(obj) {
          setObj = obj || {};
          return chain;
        },
        where(cond) {
          whereExpr = cond;
          return chain;
        },
        returning() {
          wantsReturning = true;
          return chain;
        },
        then(onfulfilled, onrejected) {
          return execUpdate().then(onfulfilled, onrejected);
        }
      };
      return chain;
    },

    delete<TTable extends TableDef<any>>(table: TTable): DeleteChain<TTable['$inferSelect']> {
      let whereExpr: ExprNode | undefined;
      let wantsReturning = false;

      const execDelete = async (): Promise<TTable['$inferSelect'][]> => {
        const params: unknown[] = [];
        let sqlStr = `DELETE FROM "${table._name}"`;
        if (whereExpr) sqlStr += ` WHERE ${whereExpr.build(params)}`;
        if (wantsReturning) {
          const rows = sqlite.prepare(`${sqlStr} RETURNING *`).all(...(params as any[])) as Record<
            string,
            unknown
          >[];
          return rows.map(r => hydrateRow(table, r)!);
        }
        sqlite.prepare(sqlStr).run(...(params as any[]));
        return [];
      };

      const chain: DeleteChain<TTable['$inferSelect']> = {
        where(cond) {
          whereExpr = cond;
          return chain;
        },
        returning() {
          wantsReturning = true;
          return chain;
        },
        then(onfulfilled, onrejected) {
          return execDelete().then(onfulfilled, onrejected);
        }
      };
      return chain;
    },

    async transaction<R>(fn: (tx: DbEngine) => Promise<R>): Promise<R> {
      const prev = txQueue;
      let release!: () => void;
      txQueue = new Promise<void>(resolve => {
        release = resolve;
      });
      await prev;
      sqlite.exec('BEGIN IMMEDIATE;');
      try {
        const result = await fn(makeEngine());
        sqlite.exec('COMMIT;');
        return result;
      } catch (err) {
        try {
          sqlite.exec('ROLLBACK;');
        } catch {
          // ignore
        }
        throw err;
      } finally {
        release();
      }
    }
  });

  return makeEngine();
}
