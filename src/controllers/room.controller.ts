import { Request, Response, NextFunction } from 'express';
import { RoomService } from '../services/room.service';

const service = new RoomService();

export class RoomController {
  static findAll(req: Request, res: Response, next: NextFunction): void {
    try {
      const rooms = service.findAll();
      res.status(200).json(rooms);
    } catch (err) { next(err); }
  }

  static findById(req: Request, res: Response, next: NextFunction): void {
    try {
      const room = service.findById(req.params.id as string);
      res.status(200).json(room);
    } catch (err) { next(err); }
  }

  static create(req: Request, res: Response, next: NextFunction): void {
    try {
      const room = service.create(req.body);
      res.status(201).json(room);
    } catch (err) { next(err); }
  }

  static update(req: Request, res: Response, next: NextFunction): void {
    try {
      const room = service.update(req.params.id as string, req.body);
      res.status(200).json(room);
    } catch (err) { next(err); }
  }

  static delete(req: Request, res: Response, next: NextFunction): void {
    try {
      service.delete(req.params.id as string);
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
