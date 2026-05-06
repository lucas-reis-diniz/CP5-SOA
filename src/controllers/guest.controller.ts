import { Request, Response, NextFunction } from 'express';
import { GuestService } from '../services/guest.service';

const service = new GuestService();

export class GuestController {
  static findAll(req: Request, res: Response, next: NextFunction): void {
    try {
      const guests = service.findAll();
      res.status(200).json(guests);
    } catch (err) { next(err); }
  }

  static findById(req: Request, res: Response, next: NextFunction): void {
    try {
      const guest = service.findById(req.params.id as string);
      res.status(200).json(guest);
    } catch (err) { next(err); }
  }

  static create(req: Request, res: Response, next: NextFunction): void {
    try {
      const guest = service.create(req.body);
      res.status(201).json(guest);
    } catch (err) { next(err); }
  }

  static update(req: Request, res: Response, next: NextFunction): void {
    try {
      const guest = service.update(req.params.id as string, req.body);
      res.status(200).json(guest);
    } catch (err) { next(err); }
  }

  static delete(req: Request, res: Response, next: NextFunction): void {
    try {
      service.delete(req.params.id as string);
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
