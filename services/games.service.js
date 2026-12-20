import crypto from 'node:crypto';
import { readAll, writeAll } from '../repositories/games.repository.js';
import { HttpError } from '../utils/HttpError.js';

function buildGame(id, data) {
  let achievementsPercent = null;
  if (data.achievementsPercent !== undefined) {
    achievementsPercent = data.achievementsPercent;
  }

  let coverUrl = '';
  if (data.coverUrl !== undefined) {
    coverUrl = data.coverUrl;
  }

  return {
    id: id,
    title: data.title.trim(),
    platform: data.platform,
    releaseYear: data.releaseYear,
    genre: data.genre.trim(),
    hoursPlayed: data.hoursPlayed,
    completed: data.completed,
    achievementsPercent: achievementsPercent,
    coverUrl: coverUrl
  };
}

export async function getGames(platform) {
  const games = await readAll();

  if (platform) {
    return games.filter((game) => game.platform === platform);
  }

  return games;
}

export async function getGameById(id) {
  const games = await readAll();
  const game = games.find((game) => game.id === id);

  if (!game) {
    throw new HttpError(404, `Game with ID ${id} does not exist`);
  }

  return game;
}

export async function createGame(data) {
  const games = await readAll();
  const newGame = buildGame(crypto.randomUUID(), data);

  games.push(newGame);
  await writeAll(games);
  return newGame;
}