import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app.js';
import { connectDB } from './config/db.js';
import { registerSocketHandlers } from './socket/socketHandler.js';
import logger from './config/logger.js';

const PORT = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await connectDB();

    const server = http.createServer(app);
    const io = new SocketIOServer(server, {
      cors: { origin: '*' }
    });

    registerSocketHandlers(io);

    server.listen(PORT, () => {
      logger.info({ msg: `Server running on port ${PORT}` });
    });
  } catch (error) {
    logger.error({ msg: 'Failed to start server', error: error.message });
    process.exit(1);
  }
};

startServer();
