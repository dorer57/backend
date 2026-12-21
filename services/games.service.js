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

function compareGames(a, b, field) {
  if (field === 'title') {
    return a.title.localeCompare(b.title);
  }
  return a[field] - b[field];
}

export async function getGames(options) {
  let games = await readAll();

  if (options.platform) {
    games = games.filter((game) => game.platform === options.platform);
  }

  if (options.search) {
    const search = options.search.trim().toLowerCase();
    games = games.filter((game) =>
      game.title.toLowerCase().includes(search) ||
      game.genre.toLowerCase().includes(search)
    );
  }

  if (options.sort) {
    games.sort((a, b) => compareGames(a, b, options.sort));

    if (options.order === 'desc') {
      games.reverse();
    }
  }

  const page = Number(options.page) || 1;
  const limit = Number(options.limit) || 10;
  const totalItems = games.length;
  const totalPages = Math.ceil(totalItems / limit);

  const start = (page - 1) * limit;
  const data = games.slice(start, start + limit);

  return {
    data: data,
    pagination: {
      page: page,
      limit: limit,
      totalItems: totalItems,
      totalPages: totalPages
    }
  };
}

export async function getStats() {
  const games = await readAll();

  const totalGames = games.length;
  const completedGames = games.filter((game) => game.completed).length;

  let completionRate = 0;
  if (totalGames > 0) {
    completionRate = Math.round((completedGames / totalGames) * 100);
  }

  let totalHours = 0;
  let mostPlayed = null;
  for (const game of games) {
    totalHours += game.hoursPlayed;
    if (mostPlayed === null || game.hoursPlayed > mostPlayed.hoursPlayed) {
      mostPlayed = game;
    }
  }

  const withAchievements = games.filter((game) => game.achievementsPercent !== null);
  let achievementsSum = 0;
  for (const game of withAchievements) {
    achievementsSum += game.achievementsPercent;
  }

  let averageAchievements = 0;
  if (withAchievements.length > 0) {
    averageAchievements = Math.round(achievementsSum / withAchievements.length);
  }

  const byPlatform = {};
  for (const game of games) {
    if (byPlatform[game.platform] === undefined) {
      byPlatform[game.platform] = 0;
    }
    byPlatform[game.platform] += 1;
  }

  let mostPlayedTitle = null;
  if (mostPlayed !== null) {
    mostPlayedTitle = mostPlayed.title;
  }

  return {
    totalGames: totalGames,
    completedGames: completedGames,
    completionRate: completionRate,
    totalHours: totalHours,
    averageAchievements: averageAchievements,
    mostPlayed: mostPlayedTitle,
    byPlatform: byPlatform
  };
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