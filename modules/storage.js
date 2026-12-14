import { readFile, writeFile } from 'node:fs/promises';
import crypto from 'node:crypto';

const DATA_FILE = './data/games.json';

export async function getAll() {
  try {
    const text = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(text);
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeFile(DATA_FILE, '[]');
      return [];
    }
    throw error;
  }
}

export async function getById(id) {
  const games = await getAll();
  return games.find((game) => game.id === id);
}

export async function create(game) {
  const games = await getAll();
  game.id = crypto.randomUUID();
  games.push(game);
  await writeFile(DATA_FILE, JSON.stringify(games, null, 2));
  return game;
}