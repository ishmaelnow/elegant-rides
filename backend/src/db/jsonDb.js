import fs from "fs/promises";
import path from "path";

const DB_PATH = path.resolve("data/db.json");

async function readDb() {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw);
}

async function writeDb(db) {
  await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export const jsonDb = {
  async getAll(table) {
    const db = await readDb();
    return db[table] ?? [];
  },

  async setAll(table, rows) {
    const db = await readDb();
    db[table] = rows;
    await writeDb(db);
  },

  async insert(table, row) {
    const rows = await this.getAll(table);
    rows.push(row);
    await this.setAll(table, rows);
    return row;
  },

  async updateById(table, id, patch) {
    const rows = await this.getAll(table);
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], ...patch };
    await this.setAll(table, rows);
    return rows[idx];
  },

  async findOne(table, predicate) {
    const rows = await this.getAll(table);
    return rows.find(predicate) ?? null;
  },

  async findMany(table, predicate) {
    const rows = await this.getAll(table);
    return rows.filter(predicate);
  },
};