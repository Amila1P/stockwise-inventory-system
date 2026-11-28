import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export type Item = {
  id: string;
  name: string;
  category: string;
  quantity: number;
  price: number;
  description: string;
  createdAt: string;
  createdBy?: string;
};

export const LOW_STOCK_THRESHOLD = 5;

const SEED_FILE = path.join(process.cwd(), "data", "inventory.json");

const IS_SERVERLESS =
  Boolean(process.env.VERCEL) ||
  Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME) ||
  process.cwd().startsWith("/var/task");

const DATA_DIR =
  process.env.DATA_DIR ||
  (IS_SERVERLESS ? "/tmp" : path.join(process.cwd(), "data"));
const FILE = path.join(DATA_DIR, "inventory.json");

async function ensureDataFile() {
  if (FILE === SEED_FILE) return; 
  try {
    await fs.access(FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let seed = "[]";
    try {
      seed = await fs.readFile(SEED_FILE, "utf-8");
    } catch {
    }
    await fs.writeFile(FILE, seed, "utf-8");
  }
}

export async function getItems(): Promise<Item[]> {
  try {
    await ensureDataFile();
    const raw = await fs.readFile(FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e: any) {
    if (e.code === "ENOENT") return [];
    console.error("Failed to read inventory:", e);
    throw new Error("Could not read inventory data");
  }
}

async function saveItems(items: Item[]) {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(items, null, 2), "utf-8");
  } catch (e) {
    console.error("Failed to write inventory:", e);
    throw new Error("Could not save inventory data");
  }
}

export async function getItem(id: string): Promise<Item | null> {
  const items = await getItems();
  return items.find((i) => i.id === id) ?? null;
}

export async function addItem(
  data: Omit<Item, "id" | "createdAt">
): Promise<Item> {
  const items = await getItems();
  const item: Item = {
    ...data,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  items.push(item);
  await saveItems(items);
  return item;
}

export async function deleteItem(id: string): Promise<boolean> {
  const items = await getItems();
  const next = items.filter((i) => i.id !== id);
  if (next.length === items.length) return false;
  await saveItems(next);
  return true;
}