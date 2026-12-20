import * as gamesService from '../services/games.service.js';

export async function getGames(req, res) {
  const games = await gamesService.getGames(req.query.platform);
  res.json(games);
}

export async function getGameById(req, res) {
  const game = await gamesService.getGameById(req.params.id);
  res.json(game);
}

export async function createGame(req, res) {
  const newGame = await gamesService.createGame(req.body);
  res.status(201).json(newGame);
}