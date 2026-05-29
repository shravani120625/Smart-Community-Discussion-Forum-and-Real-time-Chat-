# DevCircle: Community Discussion Forum with Real-Time Chat

DevCircle is an interactive, full-stack community hub combining **threaded discussion forums** with **real-time chat lounges**. It features JWT authentication, voting metrics, recursive threaded comment trees, real-time presence indicators, and live typing notifications.

This application is built using the **MERN Stack** (MongoDB, Express, React, Node) with **Socket.IO** and **Tailwind CSS**.

---

## 🌟 Key Features

### 📨 Asynchronous Forum Engine
* **Thread CRUD:** Registered users can publish, view, and delete technical discussion threads.
* **Filter & Search:** Browse threads by tags, categories (`General`, `Tech`, `Q&A`, `Projects`, `Announcements`), or title keyword search.
* **Interactive Voting:** Upvote or downvote threads to calculate a live thread score.
* **Threaded Comment Tree:** Supports multi-level nested replies that dynamically build a tree structure.

### ⚡ Real-Time Communications Gateway
* **Lounge Chat Rooms:** Epicenter channels (`#general`, `#tech`, `#showcase`, `#random`) fetching historical message logs on load.
* **Active Presence:** Tracks online users connected to the same room and displays active member lists.
* **Typing Feedback:** Notifies other chat room members when someone is actively typing.
* **User Status Logs:** System banners showing room joins and leaves.

---

## 📐 Relational Data Model (Mongoose Schemas)

### 1. User Model (`User.js`)
* **Collection:** `users`
```javascript
{
  username:  { type: String, unique: true, required: true, minlength: 3 },
  email:     { type: String, unique: true, required: true },
  password:  { type: String, required: true, select: false }, // Hashed using BcryptJS
  avatar:    { type: String }, // Dicebear SVG Bottts avatar seed
  role:      { type: String, enum: ['MEMBER', 'MOD', 'ADMIN'], default: 'MEMBER' },
  createdAt: { type: Date, default: Date.now }
}
```

### 2. Discussion Model (`Discussion.js`)
* **Collection:** `discussions`
```javascript
{
  title:     { type: String, required: true, maxlength: 100 },
  content:   { type: String, required: true },
  category:  { type: String, required: true, enum: ['General', 'Tech', 'Q&A', 'Projects', 'Announcements'] },
  tags:      [{ type: String, trim: true }],
  author:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  upvotes:   [{ type: Schema.Types.ObjectId, ref: 'User' }],
  downvotes: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now }
}
```

### 3. Comment Model (`Comment.js`)
* **Collection:** `comments`
```javascript
{
  content:       { type: String, required: true },
  discussion:    { type: Schema.Types.ObjectId, ref: 'Discussion', required: true },
  author:        { type: Schema.Types.ObjectId, ref: 'User', required: true },
  parentComment: { type: Schema.Types.ObjectId, ref: 'Comment', default: null }, // Self-referencing node
  createdAt:     { type: Date, default: Date.now }
}
```

### 4. Message Model (`Message.js`)
* **Collection:** `messages`
```javascript
{
  room:      { type: String, required: true, index: true }, // Index for fast logs queries
  sender:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
  text:      { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
}
```

---

## 📂 Monorepo Structure

```text
Community-Discussion-Forum-RealTime-Chat/
├── client/                     # Vite React Frontend
│   ├── public/                 # Static public resources
│   ├── src/
│   │   ├── components/         # Reusable UI (Navbar, DiscussionCard, CommentSection)
│   │   ├── context/            # Global context providers (AuthContext)
│   │   ├── pages/              # View pages (Login, Register, Dashboard, CreateDiscussion, etc.)
│   │   ├── services/           # Axios API services module (api.js)
│   │   ├── sockets/            # Singleton Socket.IO connection wrapper (socket.js)
│   │   ├── App.jsx             # Core router and private route guards
│   │   ├── index.css           # Custom scrollbars and Tailwind styles
│   │   └── main.jsx            # DOM compiler mount
│   ├── index.html
│   ├── tailwind.config.js      # Custom theme palettes
│   └── package.json
│
├── server/                     # Express Backend
│   ├── config/                 # Database initialization (db.js)
│   ├── controllers/            # Controller endpoints logic (auth, discussions, comments, messages)
│   ├── middleware/             # JWT auth filters (auth.js)
│   ├── models/                 # Mongoose schemas (User, Discussion, Comment, Message)
│   ├── routes/                 # Express API routing (auth, discussions, comments, messages)
│   ├── sockets/                # Socket.IO handshake and presence (chatSocket.js)
│   ├── server.js               # Entrypoint & combined HTTP server
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## 🔌 API & Socket Specifications

### REST Routes (Core API)
* `POST /api/auth/register` - Registers a new user. Returns profile details & JWT token.
* `POST /api/auth/login` - Log in with email. Returns profile details & JWT token.
* `GET /api/auth/me` - Fetch profile details of logged-in user. *(Auth Guard)*
* `GET /api/discussions` - List threads (supports search and category filters).
* `GET /api/discussions/:id` - Fetch thread details.
* `POST /api/discussions` - Publish a new thread. *(Auth Guard)*
* `DELETE /api/discussions/:id` - Delete a thread and cascades deletes comments. *(Auth Guard)*
* `POST /api/discussions/:id/vote` - Upvote or downvote thread score. *(Auth Guard)*
* `POST /api/comments` - Create comment or nested reply. *(Auth Guard)*
* `GET /api/comments/:discussionId` - Fetch comment replies.
* `GET /api/messages/:room` - Load past 100 messages for a chat channel. *(Auth Guard)*

### Socket.IO Gateway Events
* **Authentication Handshake:** The server interceptor decodes the JWT token passed in the socket client `auth` payload during handshake. If validation fails, connection is blocked.

| Event Name | Direction | Payload | Description |
|:---|:---|:---|:---|
| `join_room` | Client -> Server | `{ roomId }` | Enters a chat channel and joins socket room. Updates active lists. |
| `leave_room` | Client -> Server | `{ roomId }` | Leaves a chat channel. |
| `send_message` | Client -> Server | `{ roomId, text }` | Submits a chat message. Saved to MongoDB and broadcasted. |
| `typing` | Client -> Server | `{ roomId, isTyping }` | Emits active typing state. |
| `message_received` | Server -> Client | Message Object | Receives a new incoming message. |
| `room_users` | Server -> Client | `{ room, users: [] }` | Syncs active user list connected to the channel. |
| `typing_status` | Server -> Client | `{ username, isTyping }` | Displays active typing notification. |
| `user_status` | Server -> Client | `{ username, status, message }` | Displays system enter/exit alerts. |

---

## 🚀 Setup & Launch

### Prerequisites
* **Node.js** (v16.x or higher)
* **MongoDB** (Local instance or MongoDB Atlas Connection URI)

### Local Configuration (Environment Variables)
In the `/server` directory, create a `.env` file containing:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/community_forum
JWT_SECRET=super_secret_jwt_key_for_community_forum
CLIENT_URL=http://localhost:5173
```

### Installation Steps

1. **Boot the Backend Server:**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   *The server runs on `http://localhost:5000`.*

2. **Boot the Frontend Client:**
   Open a second terminal:
   ```bash
   cd client
   npm install
   npm run dev
   ```
   *The client runs on `http://localhost:5173` and proxies API queries to port 5000.*

---

## 🧠 Key Learnings

1. **Separation of Request-Response and Event-Driven Paradigms:** Used REST APIs for heavy database transaction operations (CRUD, Auth) and WebSockets (Socket.IO) for low-latency active updates (messages broadcast, typing state).
2. **WebSocket Authentication Handshakes:** Secured socket channels by implementing a custom middleware that decodes and validates JWTs during connection handshakes.
3. **Recursive Rendering on Flat Datastore Arrays:** Nested comment arrays recursively on the frontend to build standard multi-level replies.
4. **Performance & Search Optimizations:** Indexed collection query parameters (`room` field in Messages schema) to ensure $O(\log N)$ search lookups.

---

## 🚀 Future Development Scope

1. **Private Sockets Gateway (Redis Adapter):** Scale connection pools horizontally by distributing traffic across multiple Nodes synchronizing state via Redis Pub/Sub.
2. **Private Direct Messages (DMs):** Introduce encrypted 1-on-1 private rooms dynamically created by hashed partner IDs.
3. **Cloud Media Storages:** Offload attachment file uploads to AWS S3 buckets or Cloudinary, saving references in document entries.
4. **AI automated moderation:** Add automated content scoring via TensorFlow toxicity classification modules to flag abusive records in background queues.


## Author 
SHRAVANI HANDE
LINKEDIN LINK : https://www.linkedin.com/in/shravani-hande-a443ab331?utm_source=share_via&utm_content=profile&utm_medium=member_android

GITHUB LINK :
