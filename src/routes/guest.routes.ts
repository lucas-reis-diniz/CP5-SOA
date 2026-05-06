import { Router } from 'express';
import { GuestController } from '../controllers/guest.controller';
import { validateBody } from '../middlewares/validateBody';
import { CreateGuestDto, UpdateGuestDto } from '../dtos/guest.dto';

const router = Router();

router.get('/', GuestController.findAll);
router.get('/:id', GuestController.findById);
router.post('/', validateBody(CreateGuestDto), GuestController.create);
router.put('/:id', validateBody(UpdateGuestDto), GuestController.update);
router.delete('/:id', GuestController.delete);

export default router;
