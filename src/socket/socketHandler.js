import {
  decrementActiveUsers,
  findRoomById,
  incrementActiveUsers,
  validateRoomJoin
} from '../services/room.service.js';
import logger from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

export const registerSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    logger.info({ msg: 'Socket connected', socketId: socket.id, ip: socket.handshake.address });

    socket.on('joinRoom', async ({ roomId, username }) => {
      try {
        const room = await findRoomById(roomId);
        validateRoomJoin(room);

        socket.join(roomId);
        socket.data.roomId = roomId;
        socket.data.username = username || 'Anonymous';

        const active = incrementActiveUsers(roomId);
        logger.info({ msg: 'Socket joined room', roomId, socketId: socket.id, active });

        io.to(roomId).emit('userJoined', {
          userId: socket.id,
          username: socket.data.username,
          activeUsers: active
        });
      } catch (error) {
        const status = error instanceof AppError ? error.statusCode : 500;
        logger.error({
          msg: 'Socket join failed',
          roomId,
          socketId: socket.id,
          error: error.message,
          status
        });
        socket.emit('error', { message: error.message, status });
      }
    });

    socket.on('message', (payload) => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      const message = {
        userId: socket.id,
        username: socket.data.username || 'Anonymous',
        text: payload?.text || '',
        timestamp: new Date().toISOString()
      };
      logger.info({ msg: 'Message event', roomId, socketId: socket.id });
      io.to(roomId).emit('message', message);
    });

    socket.on('typing', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      logger.info({ msg: 'Typing event', roomId, socketId: socket.id });
      socket.to(roomId).emit('typing', { userId: socket.id, username: socket.data.username });
    });

    socket.on('stopTyping', () => {
      const roomId = socket.data.roomId;
      if (!roomId) return;
      logger.info({ msg: 'Stop typing event', roomId, socketId: socket.id });
      socket.to(roomId).emit('stopTyping', { userId: socket.id, username: socket.data.username });
    });

    socket.on('disconnect', () => {
      const roomId = socket.data.roomId;
      if (roomId) {
        const active = decrementActiveUsers(roomId);
        logger.info({ msg: 'Socket disconnected from room', roomId, socketId: socket.id, active });
        socket.to(roomId).emit('userLeft', {
          userId: socket.id,
          username: socket.data.username,
          activeUsers: active
        });
      } else {
        logger.info({ msg: 'Socket disconnected', socketId: socket.id });
      }
    });

    socket.on('error', (err) => {
      logger.error({ msg: 'Socket error', socketId: socket.id, error: err?.message });
    });
  });
};
