const User = require('../models/User');
const Room = require('../models/Room');
const Message = require('../models/Message');
const { verifySocketToken } = require('../middleware/auth');

// Track online users: userId -> { socketId, username, avatarColor }
const onlineUsers = new Map();

module.exports = (io) => {
  // ── AUTH MIDDLEWARE ───────────────────────────────────────────────────────
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));

    const decoded = verifySocketToken(token);
    if (!decoded) return next(new Error('Invalid token'));

    const user = await User.findById(decoded.id);
    if (!user) return next(new Error('User not found'));

    socket.user = user;
    next();
  });

  // ── CONNECTION ────────────────────────────────────────────────────────────
  io.on('connection', async (socket) => {
    const user = socket.user;
    console.log(`🟢 Connected: ${user.username} (${socket.id})`);

    // Mark user online
    await User.findByIdAndUpdate(user._id, { isOnline: true, socketId: socket.id });
    onlineUsers.set(user._id.toString(), {
      socketId: socket.id, username: user.username, avatarColor: user.avatarColor,
    });

    // Broadcast online status to everyone
    io.emit('user:online', { userId: user._id, username: user.username, avatarColor: user.avatarColor });

    // Send current online users list to newly connected user
    socket.emit('users:online', Array.from(onlineUsers.entries()).map(([id, info]) => ({ userId: id, ...info })));

    // ── JOIN ROOMS ──────────────────────────────────────────────────────────
    socket.on('room:join', async (roomId) => {
      try {
        const room = await Room.findById(roomId);
        if (!room) return socket.emit('error', { message: 'Room not found' });

        socket.join(roomId);
        socket.emit('room:joined', { roomId });

        // Notify others in room
        socket.to(roomId).emit('room:user_joined', {
          roomId,
          user: { id: user._id, username: user.username, avatarColor: user.avatarColor },
        });
      } catch (e) {
        socket.emit('error', { message: e.message });
      }
    });

    // ── LEAVE ROOM ──────────────────────────────────────────────────────────
    socket.on('room:leave', (roomId) => {
      socket.leave(roomId);
      socket.to(roomId).emit('room:user_left', {
        roomId,
        user: { id: user._id, username: user.username },
      });
    });

    // ── SEND MESSAGE ────────────────────────────────────────────────────────
    socket.on('message:send', async (data) => {
      const { roomId, content } = data;
      if (!content?.trim() || !roomId) return;

      try {
        // Verify user is member of room
        const room = await Room.findById(roomId);
        if (!room) return socket.emit('error', { message: 'Room not found' });

        const message = await Message.create({
          room: roomId,
          sender: user._id,
          content: content.trim(),
          type: 'text',
          readBy: [user._id],
        });

        const populated = await message.populate('sender', 'username avatarColor');

        // Broadcast to all users in room (including sender)
        io.to(roomId).emit('message:new', {
          _id: populated._id,
          room: roomId,
          sender: populated.sender,
          content: populated.content,
          type: populated.type,
          createdAt: populated.createdAt,
          readBy: populated.readBy,
        });
      } catch (e) {
        socket.emit('error', { message: e.message });
      }
    });

    // ── TYPING INDICATORS ────────────────────────────────────────────────────
    socket.on('typing:start', ({ roomId }) => {
      socket.to(roomId).emit('typing:start', { roomId, user: { id: user._id, username: user.username } });
    });

    socket.on('typing:stop', ({ roomId }) => {
      socket.to(roomId).emit('typing:stop', { roomId, userId: user._id });
    });

    // ── DELETE MESSAGE ───────────────────────────────────────────────────────
    socket.on('message:delete', async ({ messageId, roomId }) => {
      try {
        const msg = await Message.findById(messageId);
        if (!msg || msg.sender.toString() !== user._id.toString()) return;
        msg.deletedAt = new Date();
        msg.content = 'This message was deleted';
        await msg.save();
        io.to(roomId).emit('message:deleted', { messageId, roomId });
      } catch (e) {
        socket.emit('error', { message: e.message });
      }
    });

    // ── READ RECEIPT ─────────────────────────────────────────────────────────
    socket.on('message:read', async ({ messageId }) => {
      try {
        await Message.findByIdAndUpdate(messageId, { $addToSet: { readBy: user._id } });
      } catch {}
    });

    // ── DISCONNECT ────────────────────────────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`🔴 Disconnected: ${user.username}`);
      onlineUsers.delete(user._id.toString());
      await User.findByIdAndUpdate(user._id, { isOnline: false, socketId: null, lastSeen: new Date() });
      io.emit('user:offline', { userId: user._id, username: user.username, lastSeen: new Date() });
    });
  });
};
