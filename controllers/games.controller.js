import * as gamesService from '../services/games.service.js';

export async function getGames(req, res) {
  const options = {
    platform: req.query.platform,
    search: req.query.search,
    sort: req.query.sort,
    order: req.query.order,
    page: req.query.page,
    limit: req.query.limit
  };

  const result = await gamesService.getGames(options);
  res.json(result);
}

export async function getStats(req, res) {
  const stats = await gamesService.getStats();
  res.json(stats);
}

export async function getGameById(req, res) {
  const game = await gamesService.getGameById(req.params.id);
  res.json(game);
}

export async function createGame(req, res) {
  const newGame = await gamesService.createGame(req.body);
  res.status(201).json(newGame);
}

export async function replaceGame(req, res) {
  const updatedGame = await gamesService.replaceGame(req.params.id, req.body);
  res.json(updatedGame);
}

export async function updateGame(req, res) {
  const updatedGame = await gamesService.updateGame(req.params.id, req.body);
  res.json(updatedGame);
}

export async function deleteGame(req, res) {
  await gamesService.deleteGame(req.params.id);
  res.sendStatus(204);
}