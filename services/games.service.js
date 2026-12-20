import crypto from 'node:crypto';
import { readAll, writeAll } from '../repositories/games.repository.js';
import { HttpError } from '../utils/HttpError.js';
import { checkGame } from '../utils/checkGame.js';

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

function findGameIndex(games, id) {
  const index = games.findIndex((game) => game.id === id);

  if (index === -1) {
    throw new HttpError(404, `Game with ID ${id} does not exist`);
  }

  return index;
}

function checkDuplicate(games, title, platform, ignoreId) {
  const duplicate = games.find((game) =>
    game.id !== ignoreId &&
    game.title.toLowerCase() === title.trim().toLowerCase() &&
    game.platform === platform
  );

  if (duplicate) {
    throw new HttpError(409, `"${duplicate.title}" on ${platform} is already in the collection`);
  }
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
  const index = findGameIndex(games, id);
  return games[index];
}

export async function createGame(data) {
  const games = await readAll();
  checkDuplicate(games, data.title, data.platform, null);

  const newGame = buildGame(crypto.randomUUID(), data);
  games.push(newGame);
  await writeAll(games);
  return newGame;
}

export async function replaceGame(id, data) {
  const games = await readAll();
  const index = findGameIndex(games, id);
  checkDuplicate(games, data.title, data.platform, id);

  const updatedGame = buildGame(id, data);
  games[index] = updatedGame;
  await writeAll(games);
  return updatedGame;
}

export async function updateGame(id, changes) {
  const games = await readAll();
  const index = findGameIndex(games, id);

  const merged = { ...games[index], ...changes };

  const details = checkGame(merged, false);
  if (details.length > 0) {
    throw new HttpError(400, 'Validation failed', details);
  }

  checkDuplicate(games, merged.title, merged.platform, id);

  const updatedGame = buildGame(id, merged);
  games[index] = updatedGame;
  await writeAll(games);
  return updatedGame;
}

export async function deleteGame(id) {
  const games = await readAll();
  const index = findGameIndex(games, id);

  games.splice(index, 1);
  await writeAll(games);
}