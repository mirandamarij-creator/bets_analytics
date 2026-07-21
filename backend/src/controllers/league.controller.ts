import { Request, Response, NextFunction } from 'express';
import { ILeagueRepository } from '../interfaces';

export function createLeagueController(leagueRepo: ILeagueRepository) {
  return {
    listLeagues: async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const leagues = await leagueRepo.findAllLeagues();
        res.json(leagues);
      } catch (err) {
        next(err);
      }
    },
    getTeams: async (req: Request, res: Response, next: NextFunction) => {
      try {
        const slug = req.params.slug;
        const league = await leagueRepo.findLeagueBySlug(slug);
        if (!league) {
          res.status(404).json({ error: `league "${slug}" not found` });
          return;
        }
        const teams = await leagueRepo.findTeamsByLeague(league.id);
        res.json(teams);
      } catch (err) {
        next(err);
      }
    },
  };
}
