const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// GET /api/rooms  — all rooms user is a member of + public rooms
router.get('/', protect, async (req, res) => {
  try {
    const rooms = await Room.find({
      $or: [{ members: req.user._id }, { isPrivate: false, type: 'group' }]
    }).populate('members', 'username avatarColor isOnline lastSeen').populate('createdBy', 'username');
    res.json({ success: true, data: rooms });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// POST /api/rooms  — create group room
router.post('/', protect, async (req, res) => {
  const { name, description, icon, isPrivate } = req.body;
  if (!name) return res.status(400).json({ success: false, message: 'Room name required' });
  try {
    const room = await Room.create({
      name, description, icon: icon || '💬', isPrivate: isPrivate || false,
      members: [req.user._id], createdBy: req.user._id, type: 'group',
    });
    const populated = await room.populate('members', 'username avatarColor isOnline');
    res.status(201).json({ success: true, data: populated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// POST /api/rooms/direct  — get or create 1-on-1 DM room
router.post('/direct', protect, async (req, res) => {
  const { targetUserId } = req.body;
  if (!targetUserId) return res.status(400).json({ success: false, message: 'Target user required' });
  try {
    const target = await User.findById(targetUserId);
    if (!target) return res.status(404).json({ success: false, message: 'User not found' });

    // Look for existing DM
    let room = await Room.findOne({
      type: 'direct',
      members: { $all: [req.user._id, targetUserId], $size: 2 }
    }).populate('members', 'username avatarColor isOnline lastSeen');

    if (!room) {
      room = await Room.create({
        name: `${req.user.username} & ${target.username}`,
        type: 'direct',
        members: [req.user._id, targetUserId],
        createdBy: req.user._id,
      });
      room = await room.populate('members', 'username avatarColor isOnline lastSeen');
    }
    res.json({ success: true, data: room });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// POST /api/rooms/:id/join
router.post('/:id/join', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    if (!room.members.includes(req.user._id)) {
      room.members.push(req.user._id);
      await room.save();
    }
    const populated = await room.populate('members', 'username avatarColor isOnline');
    res.json({ success: true, data: populated });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// GET /api/rooms/:id/messages  — paginated history
router.get('/:id/messages', protect, async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const messages = await Message.find({ room: req.params.id, deletedAt: null })
      .populate('sender', 'username avatarColor')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));
    res.json({ success: true, data: messages.reverse() });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

// DELETE /api/rooms/:id/messages/:msgId
router.delete('/:id/messages/:msgId', protect, async (req, res) => {
  try {
    const msg = await Message.findById(req.params.msgId);
    if (!msg) return res.status(404).json({ success: false, message: 'Message not found' });
    if (msg.sender.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not your message' });
    msg.deletedAt = new Date();
    msg.content = 'This message was deleted';
    await msg.save();
    res.json({ success: true, message: 'Message deleted' });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
