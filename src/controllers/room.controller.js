import {
  createRoom,
  findRoomById,
  getRoomInfo,
  validateRoomJoin
} from '../services/room.service.js';
import logger from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

export const handleCreateRoom = async (req, res, next) => {
  try {
    const { roomName, expiresInMinutes, maxUsers } = req.body;
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;
    const result = await createRoom({ roomName, expiresInMinutes, maxUsers, baseUrl });
    return res.status(201).json(result);
  } catch (error) {
    logger.error({ msg: 'Room creation failed', error: error.message });
    return next(error);
  }
};

export const handleJoinRoom = async (req, res, next) => {
  try {
    const { roomId } = req.body;
    logger.info({ msg: 'Join attempt', roomId, ip: req.ip });
    const room = await findRoomById(roomId);
    validateRoomJoin(room);
    logger.info({ msg: 'Join success', roomId });
    return res.status(200).json({ status: 'ok' });
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ status: 'error', message: error.message });
    }
    logger.error({ msg: 'Join failed', error: error.message });
    return next(error);
  }
};

export const handleGetRoomInfo = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const info = await getRoomInfo(roomId);
    return res.status(200).json(info);
  } catch (error) {
    if (error instanceof AppError) {
      return res.status(error.statusCode).json({ status: 'error', message: error.message });
    }
    return next(error);
  }
};
