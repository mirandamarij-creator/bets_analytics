import { Request, Response, NextFunction } from 'express';
import { IScoreboardService } from '../interfaces';
import { config } from '../config';

export function createScoreboardController(scoreboardService: IScoreboardService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const league = req.query.league as string;
      const date = req.query.date as string | undefined;

      if (!league) {
        res.status(400).json({ error: 'query parameter "league" is required' });
        return;
      }

      const leagueConfig = config.footballLeagues.find(
        (l) => l.shortName.toLowerCase() === league.toLowerCase() || l.league === league
      );
      if (!leagueConfig) {
        res.status(400).json({ error: `unsupported league "${league}"` });
        return;
      }

      const data = await scoreboardService.getScoreboard(leagueConfig.slug, leagueConfig.league, date);
      res.json(data);
    } catch (err) {
      next(err);
    }
  };
}
