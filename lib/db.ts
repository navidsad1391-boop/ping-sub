import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedDatabase } from "./seed";

const DB_PATH =
  process.env.KAFINO_DB || path.join(process.cwd(), "data", "kafino.db");

type GlobalWithDb = typeof globalThis & { __kafinoDb?: Database.Database };

function open(): Database.Database {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  const schema = fs.readFileSync(path.join(process.cwd(), "lib", "schema.sql"), "utf8");
  db.exec(schema);
  seedDatabase(db);
  return db;
}

/** One connection per process (Next dev reloads modules often). */
export function getDb(): Database.Database {
  const g = globalThis as GlobalWithDb;
  if (!g.__kafinoDb || !g.__kafinoDb.open) g.__kafinoDb = open();
  return g.__kafinoDb;
}

export type Row = Record<string, unknown>;

export function all<T = Row>(sql: string, ...params: unknown[]): T[] {
  return getDb().prepare(sql).all(...params) as T[];
}

export function get<T = Row>(sql: string, ...params: unknown[]): T | undefined {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function run(sql: string, ...params: unknown[]) {
  return getDb().prepare(sql).run(...params);
}

export function tx<T>(fn: () => T): T {
  const db = getDb();
  const wrapped = db.transaction(fn);
  return wrapped() as T;
}
