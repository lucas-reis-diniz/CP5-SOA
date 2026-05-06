import { Request, Response, NextFunction } from 'express';
import { ReservationService } from '../services/reservation.service';

const service = new ReservationService();

export class ReservationController {
  static findAll(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservations = service.findAll();
      res.status(200).json(reservations);
    } catch (err) { next(err); }
  }

  static findById(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservation = service.findById(req.params.id as string);
      res.status(200).json(reservation);
    } catch (err) { next(err); }
  }

  static findByGuestId(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservations = service.findByGuestId(req.params.guestId as string);
      res.status(200).json(reservations);
    } catch (err) { next(err); }
  }

  static create(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservation = service.create(req.body);
      res.status(201).json(reservation);
    } catch (err) { next(err); }
  }

  static checkin(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservation = service.checkin(req.params.id as string);
      res.status(200).json(reservation);
    } catch (err) { next(err); }
  }

  static checkout(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservation = service.checkout(req.params.id as string);
      res.status(200).json(reservation);
    } catch (err) { next(err); }
  }

  static cancel(req: Request, res: Response, next: NextFunction): void {
    try {
      const reservation = service.cancel(req.params.id as string);
      res.status(200).json(reservation);
    } catch (err) { next(err); }
  }
}
