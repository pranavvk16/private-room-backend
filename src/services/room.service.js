import Room from '../models/Room.js';
import { generateRoomId } from '../utils/generateRoomId.js';
import { AppError } from '../utils/AppError.js';
import logger from '../config/logger.js';

const activeUsers = new Map(); // Tracks active sockets per roomId

export const getActiveUserCount = (roomId) => activeUsers.get(roomId) || 0;

export const incrementActiveUsers = (roomId) => {
  const current = activeUsers.get(roomId) || 0;
  activeUsers.set(roomId, current + 1);
  return activeUsers.get(roomId);
};

export const decrementActiveUsers = (roomId) => {
  const current = activeUsers.get(roomId) || 0;
  const next = Math.max(current - 1, 0);
  if (next === 0) {
    activeUsers.delete(roomId);
  } else {
    activeUsers.set(roomId, next);
  }
  return next;
};

export const createRoom = async ({ roomName, expiresInMinutes, maxUsers, baseUrl }) => {
  if (!roomName || typeof roomName !== 'string') {
    throw new AppError('roomName is required and must be a string', 400);
  }
  if (!expiresInMinutes || Number.isNaN(Number(expiresInMinutes)) || expiresInMinutes <= 0) {
    throw new AppError('expiresInMinutes must be a positive number', 400);
  }
  if (!maxUsers || Number.isNaN(Number(maxUsers)) || maxUsers <= 0) {
    throw new AppError('maxUsers must be a positive number', 400);
  }

  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
  const roomId = generateRoomId();

  const room = await Room.create({
    roomId,
    name: roomName.trim(),
    maxUsers,
    expiresAt
  });

  const shareableLink = `${baseUrl?.replace(/\/$/, '') || ''}/join/${room.roomId}`;

  logger.info({
    msg: 'Room created',
    roomId: room.roomId,
    name: room.name,
    maxUsers: room.maxUsers,
    expiresAt: room.expiresAt.toISOString()
  });

  return { roomId: room.roomId, shareableLink };
};

export const findRoomById = async (roomId) => {
  if (!roomId) throw new AppError('roomId is required', 400);
  const room = await Room.findOne({ roomId }).lean();
  return room;
};

export const validateRoomJoin = (room) => {
  if (!room) {
    throw new AppError('Room not found', 404);
  }

  const now = new Date();
  if (room.expiresAt <= now) {
    logger.warn({ msg: 'Join rejected - room expired', roomId: room.roomId });
    throw new AppError('Room has expired', 410);
  }

  const currentCount = getActiveUserCount(room.roomId);
  if (currentCount >= room.maxUsers) {
    logger.warn({
      msg: 'Join rejected - capacity reached',
      roomId: room.roomId,
      active: currentCount,
      maxUsers: room.maxUsers
    });
    throw new AppError('Room is at capacity', 429);
  }

  logger.info({
    msg: 'Join allowed',
    roomId: room.roomId,
    active: currentCount,
    maxUsers: room.maxUsers
  });
};

export const getRoomInfo = async (roomId) => {
  const room = await findRoomById(roomId);
  if (!room) {
    throw new AppError('Room not found', 404);
  }
  const now = new Date();
  const isExpired = room.expiresAt <= now;
  return {
    roomId: room.roomId,
    name: room.name,
    expiresAt: room.expiresAt,
    maxUsers: room.maxUsers,
    isExpired
  };
};
