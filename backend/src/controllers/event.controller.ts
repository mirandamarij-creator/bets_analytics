import { Request, Response, NextFunction } from 'express';
import { IScoreboardService } from '../interfaces';

export function createEventController(scoreboardService: IScoreboardService) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        res.status(400).json({ error: 'invalid event id' });
        return;
      }

      const data = await scoreboardService.getEventDetail(id);
      if (!data) {
        res.status(404).json({ error: 'event not found' });
        return;
      }

      res.json(data);
    } catch (err) {
      next(err);
    }
  };
}
