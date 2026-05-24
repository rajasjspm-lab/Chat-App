/**
 * Seed Script — Run once to populate demo data
 * Usage: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User    = require('./models/User');
const Room    = require('./models/Room');
const Message = require('./models/Message');
const connectDB = require('./config/db');

async function seed() {
  await connectDB();
  console.log('🌱 Seeding database...\n');

  // Clear existing
  await User.deleteMany({});
  await Room.deleteMany({});
  await Message.deleteMany({});

  // Create users
  const users = await User.create([
    { username: 'alice',   email: 'alice@chat.com',   password: 'alice123',   avatarColor: '#6366f1', bio: 'Frontend dev & coffee enthusiast ☕', isOnline: false },
    { username: 'bob',     email: 'bob@chat.com',     password: 'bob123',     avatarColor: '#ec4899', bio: 'Backend wizard 🧙', isOnline: false },
    { username: 'charlie', email: 'charlie@chat.com', password: 'charlie123', avatarColor: '#10b981', bio: 'DevOps & cloud stuff', isOnline: false },
    { username: 'diana',   email: 'diana@chat.com',   password: 'diana123',   avatarColor: '#f59e0b', bio: 'Designer | Figma fanatic 🎨', isOnline: false },
  ]);

  console.log(`✅ Created ${users.length} users`);

  // Create rooms
  const rooms = await Room.create([
    {
      name: 'General',
      description: 'Chat about anything and everything 🌍',
      icon: '💬', type: 'group', isPrivate: false,
      members: users.map(u => u._id),
      createdBy: users[0]._id,
    },
    {
      name: 'Dev Talk',
      description: 'Programming, bugs, and code reviews 💻',
      icon: '💻', type: 'group', isPrivate: false,
      members: users.map(u => u._id),
      createdBy: users[1]._id,
    },
    {
      name: 'Design Corner',
      description: 'UI/UX, design systems, and inspiration 🎨',
      icon: '🎨', type: 'group', isPrivate: false,
      members: [users[0]._id, users[3]._id],
      createdBy: users[3]._id,
    },
    {
      name: 'Random',
      description: 'Memes, fun stuff, and random thoughts 😂',
      icon: '🎲', type: 'group', isPrivate: false,
      members: users.map(u => u._id),
      createdBy: users[2]._id,
    },
  ]);

  console.log(`✅ Created ${rooms.length} rooms`);

  // Seed some messages in General
  await Message.create([
    { room: rooms[0]._id, sender: users[0]._id, content: 'Hey everyone! Welcome to Pulse Chat 🎉' },
    { room: rooms[0]._id, sender: users[1]._id, content: 'Thanks Alice! This looks awesome 🔥' },
    { room: rooms[0]._id, sender: users[2]._id, content: 'Real-time chat with Socket.io is so smooth!' },
    { room: rooms[0]._id, sender: users[3]._id, content: 'Love the dark theme 😍' },
    { room: rooms[0]._id, sender: users[0]._id, content: 'Feel free to explore the rooms and start chatting!' },
    { room: rooms[1]._id, sender: users[1]._id, content: 'Anyone tried the new Bun runtime? 🐰' },
    { room: rooms[1]._id, sender: users[2]._id, content: 'Yeah it\'s blazing fast! Way better startup times.' },
    { room: rooms[3]._id, sender: users[0]._id, content: 'Why do programmers prefer dark mode? Because light attracts bugs 🐛😂' },
    { room: rooms[3]._id, sender: users[3]._id, content: 'I\'m crying 😂😂' },
  ]);

  console.log('✅ Seeded messages');

  console.log('\n🎉 Seed complete!\n');
  console.log('Demo accounts:');
  console.log('  alice@chat.com   / alice123');
  console.log('  bob@chat.com     / bob123');
  console.log('  charlie@chat.com / charlie123');
  console.log('  diana@chat.com   / diana123\n');

  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
