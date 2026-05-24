const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Room name is required'],
    trim: true,
    maxlength: 40,
  },
  description: {
    type: String,
    default: '',
    maxlength: 120,
  },
  type: {
    type: String,
    enum: ['group', 'direct'],
    default: 'group',
  },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  icon: { type: String, default: '💬' },
  isPrivate: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Room', RoomSchema);
