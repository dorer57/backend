export const PLATFORMS = ['PC', 'PlayStation 2', 'PlayStation 4', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch'];

const REQUIRED_FIELDS = ['title', 'platform', 'releaseYear', 'genre', 'hoursPlayed', 'completed'];

export function checkGame(game, isPartial) {
  const details = [];
  const currentYear = new Date().getFullYear();

  if (!isPartial) {
    for (const field of REQUIRED_FIELDS) {
      if (game[field] === undefined) {
        details.push({ field: field, message: `${field} is required` });
      }
    }
  }

  if (game.title !== undefined) {
    if (typeof game.title !== 'string' || game.title.trim() === '') {
      details.push({ field: 'title', message: 'Title must be a non-empty string' });
    }
  }

  if (game.platform !== undefined) {
    if (!PLATFORMS.includes(game.platform)) {
      details.push({ field: 'platform', message: `Platform must be one of: ${PLATFORMS.join(', ')}` });
    }
  }

  if (game.releaseYear !== undefined) {
    if (!Number.isInteger(game.releaseYear) || game.releaseYear < 1970 || game.releaseYear > currentYear) {
      details.push({ field: 'releaseYear', message: `Release year must be a whole number from 1970 to ${currentYear}` });
    }
  }

  if (game.genre !== undefined) {
    if (typeof game.genre !== 'string' || game.genre.trim() === '') {
      details.push({ field: 'genre', message: 'Genre must be a non-empty string' });
    }
  }

  if (game.hoursPlayed !== undefined) {
    if (typeof game.hoursPlayed !== 'number' || game.hoursPlayed < 0) {
      details.push({ field: 'hoursPlayed', message: 'Hours played must be a number, 0 or more' });
    }
  }

  if (game.completed !== undefined) {
    if (typeof game.completed !== 'boolean') {
      details.push({ field: 'completed', message: 'Completed must be true or false' });
    }
  }

  if (game.achievementsPercent !== undefined && game.achievementsPercent !== null) {
    if (typeof game.achievementsPercent !== 'number' || game.achievementsPercent < 0 || game.achievementsPercent > 100) {
      details.push({ field: 'achievementsPercent', message: 'Achievements percent must be a number from 0 to 100, or null' });
    }
  }

  if (game.coverUrl !== undefined && game.coverUrl !== '') {
    if (typeof game.coverUrl !== 'string' || !game.coverUrl.startsWith('http')) {
      details.push({ field: 'coverUrl', message: 'Cover URL must be a link that starts with http' });
    }
  }

  return details;
}