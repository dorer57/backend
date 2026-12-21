import { Router } from 'express';
import * as gamesController from '../controllers/games.controller.js';
import { validateFullGame, validatePartialGame } from '../middleware/validateGame.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(validateQuery, gamesController.getGames)
  .post(validateFullGame, gamesController.createGame)
  .all(methodNotAllowed('GET, POST'));

router.route('/stats')
  .get(gamesController.getStats)
  .all(methodNotAllowed('GET'));

router.route('/:id')
  .get(gamesController.getGameById)
  .put(validateFullGame, gamesController.replaceGame)
  .patch(validatePartialGame, gamesController.updateGame)
  .delete(gamesController.deleteGame)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;