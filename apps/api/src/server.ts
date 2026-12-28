import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import { verifyStaffToken } from './modules/users/staff-session';
import app from './app';
import { connectDB } from './config/db';
import { DEFAULT_PORT, ALLOWED_ORIGINS } from './constants';

declare global {
  var io: Server | undefined;
}

const PORT = process.env.PORT || DEFAULT_PORT;

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials: true,
  },
});

globalThis.io = io;

io.use((socket, next) => {
  if (!verifyStaffToken(socket.handshake.auth?.token)) return next(new Error('No autorizado'));
  next();
});

io.on('connection', (socket) => {
  socket.on('join-kitchen', () => socket.join('kitchen'));
  socket.on('leave-kitchen', () => socket.leave('kitchen'));
});

const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      console.error('❌ JWT_SECRET no está configurado. Revisá apps/api/.env');
      process.exit(1);
    }

    await connectDB();
    httpServer.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
    });
    return { httpServer, io };
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

export { httpServer, io, startServer };
