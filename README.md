# 💬 Pulse Chat — Real-Time Chat App

A full-stack real-time chat application built with **Socket.io**, **Node.js**, **MongoDB**, and **Vanilla JS**.

---

## 📁 Project Structure

```
chat-app/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── auth.js            # JWT middleware + socket token verifier
│   ├── models/
│   │   ├── User.js            # User schema (username, email, online status)
│   │   ├── Room.js            # Room schema (group/direct)
│   │   └── Message.js         # Message schema (content, sender, readBy)
│   ├── routes/
│   │   ├── auth.js            # Register, Login, Profile, User list
│   │   └── rooms.js           # Room CRUD + message history + DM
│   ├── socket/
│   │   └── index.js           # All Socket.io events (core real-time logic)
│   ├── seed.js                # Demo data seed script
│   ├── server.js              # Express + Socket.io entry point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── css/
│   │   └── style.css          # Full dark-theme design system
│   ├── js/
│   │   └── api.js             # API helpers, auth, utilities
│   └── pages/
│       └── chat.html          # Main chat application (single page)
│
└── index.html                 # Login / Register page
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v16+ — https://nodejs.org
- **MongoDB** local or Atlas: https://www.mongodb.com/atlas

---

### 1. Backend Setup

```bash
cd chat-app/backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/chatapp
JWT_SECRET=change_this_to_something_long_and_secret
JWT_EXPIRE=7d
```

**Seed demo data** (optional but recommended):
```bash
node seed.js
```

**Start the server:**
```bash
npm run dev    # development with auto-restart
npm start      # production
```

Expected output:
```
✅ MongoDB Connected: localhost
💬 Chat App Server running on http://localhost:5000
🔌 Socket.io ready for real-time connections
```

---

### 2. Frontend Setup

No build step needed — pure HTML/CSS/JS.

**Option A:** Open directly
```
Open: chat-app/index.html in your browser
```

**Option B:** Serve with local server (recommended)
```bash
# Python
python3 -m http.server 3000

# Node
npx live-server --port=3000

# Visit: http://localhost:3000
```

---

### 3. Demo Accounts (after seeding)

| Email | Password | Username |
|-------|----------|----------|
| alice@chat.com | alice123 | alice |
| bob@chat.com | bob123 | bob |
| charlie@chat.com | charlie123 | charlie |
| diana@chat.com | diana123 | diana |

Open multiple browser tabs/windows to test real-time messaging!

---

## ⚡ Real-Time Features (Socket.io Events)

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `room:join` | `roomId` | Join a chat room |
| `room:leave` | `roomId` | Leave a chat room |
| `message:send` | `{roomId, content}` | Send a message |
| `message:delete` | `{messageId, roomId}` | Delete own message |
| `message:read` | `{messageId}` | Mark message as read |
| `typing:start` | `{roomId}` | Start typing indicator |
| `typing:stop` | `{roomId}` | Stop typing indicator |

### Server → Client
| Event | Description |
|-------|-------------|
| `message:new` | New message broadcast to room |
| `message:deleted` | Message deletion broadcast |
| `typing:start` | Someone is typing |
| `typing:stop` | Someone stopped typing |
| `user:online` | User came online |
| `user:offline` | User went offline |
| `users:online` | Full online users list on connect |

---

## 🔌 REST API

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update bio/color |
| GET | `/api/auth/users` | List all users (for DM) |

### Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/rooms` | Get user's rooms |
| POST | `/api/rooms` | Create group room |
| POST | `/api/rooms/direct` | Get/create DM room |
| POST | `/api/rooms/:id/join` | Join a room |
| GET | `/api/rooms/:id/messages` | Get message history |
| DELETE | `/api/rooms/:id/messages/:msgId` | Delete message |

---

## 🎨 Features

- ✅ **Real-time messaging** with Socket.io
- ✅ **User authentication** with JWT
- ✅ **Group channels** (create, join, browse)
- ✅ **Direct messages** (1-on-1)
- ✅ **Typing indicators** (live "X is typing…")
- ✅ **Online/offline status** with real-time updates
- ✅ **Message history** from MongoDB
- ✅ **Delete messages** (own messages only)
- ✅ **Emoji quick-send** toolbar
- ✅ **Custom avatar colors** and bio
- ✅ **Online users panel** (right sidebar)
- ✅ **Auto-reconnect** handling
- ✅ **Day dividers** in message history
- ✅ **Dark mode** design

---

## 🛠️ Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Backend | Node.js, Express.js |
| Real-time | Socket.io v4 |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |

---

## 📦 Backend Dependencies

```json
{
  "express": "^4.18.2",
  "socket.io": "^4.7.2",
  "mongoose": "^7.3.1",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.3",
  "cors": "^2.8.5",
  "dotenv": "^16.0.3"
}
```

---

## 💡 Concepts Learned

- **WebSocket with Socket.io** — bidirectional event-based communication
- **Event handling** — emitting and listening to named events
- **Backend broadcasting** — `io.to(room).emit()` vs `socket.to(room).emit()`
- **Socket authentication** — JWT verification in Socket.io middleware
- **Online/offline tracking** — Map-based connected users registry
- **Typing indicators** — debounced emit pattern
- **Room management** — join/leave socket rooms
- **REST + WebSocket hybrid** — HTTP for history, WS for real-time
- **JWT auth** — stateless authentication across HTTP and WS
- **MongoDB subdocuments** — embedded messages with sender population
