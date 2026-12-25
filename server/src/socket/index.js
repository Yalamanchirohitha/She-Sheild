import jwt from 'jsonwebtoken';
import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { User, STAFF_ROLES } from '../models/User.js';

let ioInstance = null;

function parseCookies(header = '') {
  return header.split(';').reduce((acc, part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return acc;
    const key = part.slice(0, idx).trim();
    const value = decodeURIComponent(part.slice(idx + 1).trim());
    acc[key] = value;
    return acc;
  }, {});
}

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  ioInstance.use(async (socket, next) => {
    try {
      const cookies = parseCookies(socket.handshake.headers.cookie || '');
      const token = cookies[env.cookieName];
      if (!token) {
        return next(new Error('Unauthorized'));
      }
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub).select('name email role isActive');
      if (!user || !user.isActive) {
        return next(new Error('Unauthorized'));
      }
      socket.user = {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
      };
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  ioInstance.on('connection', (socket) => {
    const { id, role } = socket.user;
    socket.join(`user:${id}`);
    if (STAFF_ROLES.includes(role)) {
      socket.join('role:staff');
    }
    socket.on('disconnect', () => {});
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitToStaff(event, payload) {
  if (ioInstance) {
    ioInstance.to('role:staff').emit(event, payload);
  }
}

export function emitToUser(userId, event, payload) {
  if (ioInstance && userId) {
    ioInstance.to(`user:${String(userId)}`).emit(event, payload);
  }
}
