import { Router } from 'express';
import * as gamesController from '../controllers/games.controller.js';
import { validateFullGame, validatePartialGame } from '../middleware/validateGame.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(gamesController.getGames)
  .post(validateFullGame, gamesController.createGame)
  .all(methodNotAllowed('GET, POST'));

router.route('/:id')
  .get(gamesController.getGameById)
  .put(validateFullGame, gamesController.replaceGame)
  .patch(validatePartialGame, gamesController.updateGame)
  .delete(gamesController.deleteGame)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;