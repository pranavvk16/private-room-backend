import { Router } from 'express';
import {
  handleCreateRoom,
  handleGetRoomInfo,
  handleJoinRoom
} from '../controllers/room.controller.js';

const router = Router();

router.post('/create', handleCreateRoom);
router.post('/join', handleJoinRoom);
router.get('/info/:roomId', handleGetRoomInfo);

export default router;
