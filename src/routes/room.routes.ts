import { Router } from 'express';
import { RoomController } from '../controllers/room.controller';
import { validateBody } from '../middlewares/validateBody';
import { CreateRoomDto, UpdateRoomDto } from '../dtos/room.dto';

const router = Router();

router.get('/', RoomController.findAll);
router.get('/:id', RoomController.findById);
router.post('/', validateBody(CreateRoomDto), RoomController.create);
router.put('/:id', validateBody(UpdateRoomDto), RoomController.update);
router.delete('/:id', RoomController.delete);

export default router;
