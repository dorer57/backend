import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const DATA_FILE = path.join(import.meta.dirname, '..', 'data', 'games.json');

async function saveAll(games) {
  await mkdir(path.dirname(DATA_FILE), { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(games, null, 2));
}

export async function getAll() {
  let text;

  try {
    text = await readFile(DATA_FILE, 'utf-8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      await saveAll([]);
      return [];
    }
    throw error;
  }

  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error('Data file contains invalid JSON');
  }
}

export async function getById(id) {
  const games = await getAll();
  return games.find((game) => game.id === id);
}

export async function create(data) {
  const games = await getAll();

  const newGame = {
    id: crypto.randomUUID(),
    title: data.title,
    platform: data.platform,
    releaseYear: data.releaseYear,
    genre: data.genre,
    hoursPlayed: data.hoursPlayed,
    completed: data.completed,
    achievementsPercent: data.achievementsPercent ?? null,
    coverUrl: data.coverUrl ?? ''
  };

  games.push(newGame);
  await saveAll(games);
  return newGame;
}