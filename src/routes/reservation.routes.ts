import { Router } from 'express';
import { ReservationController } from '../controllers/reservation.controller';
import { validateBody } from '../middlewares/validateBody';
import { CreateReservationDto } from '../dtos/reservation.dto';

const router = Router();

router.get('/', ReservationController.findAll);
router.get('/guest/:guestId', ReservationController.findByGuestId);
router.get('/:id', ReservationController.findById);
router.post('/', validateBody(CreateReservationDto), ReservationController.create);
router.patch('/:id/checkin', ReservationController.checkin);
router.patch('/:id/checkout', ReservationController.checkout);
router.patch('/:id/cancel', ReservationController.cancel);

export default router;
