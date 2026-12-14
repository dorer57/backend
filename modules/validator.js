const PLATFORMS = ['PC', 'PlayStation 2', 'PlayStation 4', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch'];

export function validateGame(game) {
  if (typeof game.title !== 'string' || game.title.trim() === '') {
    return 'Title is required and must be a non-empty string';
  }

  if (!PLATFORMS.includes(game.platform)) {
    return `Platform must be one of: ${PLATFORMS.join(', ')}`;
  }

  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(game.releaseYear) || game.releaseYear < 1970 || game.releaseYear > currentYear) {
    return `Release year must be a whole number from 1970 to ${currentYear}`;
  }

  if (typeof game.genre !== 'string' || game.genre.trim() === '') {
    return 'Genre is required and must be a non-empty string';
  }

  if (typeof game.hoursPlayed !== 'number' || game.hoursPlayed < 0) {
    return 'Hours played must be a number, 0 or more';
  }

  if (typeof game.completed !== 'boolean') {
    return 'Completed must be true or false';
  }

  if (game.achievementsPercent !== undefined && game.achievementsPercent !== null) {
    if (typeof game.achievementsPercent !== 'number' || game.achievementsPercent < 0 || game.achievementsPercent > 100) {
      return 'Achievements percent must be a number from 0 to 100, or null';
    }
  }

  if (game.coverUrl !== undefined && game.coverUrl !== '') {
    if (typeof game.coverUrl !== 'string' || !game.coverUrl.startsWith('http')) {
      return 'Cover URL must be a link that starts with http';
    }
  }

  return null;
}