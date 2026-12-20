import { readFile, writeFile } from 'node:fs/promises';

const DATA_FILE = './data/games.json';

export async function readAll() {
  try {
    const text = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw error;
  }
}

export async function writeAll(games) {
  await writeFile(DATA_FILE, JSON.stringify(games, null, 2));
}