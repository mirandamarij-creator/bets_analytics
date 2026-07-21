import { Router } from 'express';
import { RequestHandler } from 'express';

export function createRouter(
  scoreboardHandler: RequestHandler,
  eventHandler: RequestHandler,
  listLeaguesHandler: RequestHandler,
  getTeamsHandler: RequestHandler,
): Router {
  const router = Router();

  router.get('/scoreboard', scoreboardHandler);
  router.get('/events/:id', eventHandler);
  router.get('/leagues', listLeaguesHandler);
  router.get('/leagues/:slug/teams', getTeamsHandler);

  return router;
}
