const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');

// In-memory tracker for active users per room: roomName -> Array of User info objects
const activeRooms = {};

const initSockets = (io) => {
  // Authentication middleware for Socket.IO connections
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      // Verify JWT
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Fetch user details
      const user = await User.findById(decoded.id).select('username avatar role');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      // Attach user details to socket object
      socket.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket Connected: User ${socket.user.username} (${socket.id})`);

    // Keep track of current room this socket is in
    let currentRoom = null;

    // Join room event
    socket.on('join_room', async ({ roomId }) => {
      // If already in a room, leave it first
      if (currentRoom) {
        socket.leave(currentRoom);
        removeUserFromRoom(currentRoom, socket.user.username, io);
      }

      // Join new room
      socket.join(roomId);
      currentRoom = roomId;
      console.log(`User ${socket.user.username} joined room: ${roomId}`);

      // Add user to active rooms tracker
      if (!activeRooms[roomId]) {
        activeRooms[roomId] = [];
      }

      // Avoid duplicates
      const userExists = activeRooms[roomId].some(u => u.username === socket.user.username);
      if (!userExists) {
        activeRooms[roomId].push({
          id: socket.user._id,
          username: socket.user.username,
          avatar: socket.user.avatar,
          role: socket.user.role
        });
      }

      // Broadcast updated user list to room members
      io.to(roomId).emit('room_users', {
        room: roomId,
        users: activeRooms[roomId]
      });

      // Notify room members
      socket.to(roomId).emit('user_status', {
        username: socket.user.username,
        status: 'joined',
        message: `${socket.user.username} has joined the chat`
      });
    });

    // Leave room event
    socket.on('leave_room', ({ roomId }) => {
      if (roomId) {
        socket.leave(roomId);
        console.log(`User ${socket.user.username} left room: ${roomId}`);
        removeUserFromRoom(roomId, socket.user.username, io);
        if (currentRoom === roomId) {
          currentRoom = null;
        }
      }
    });

    // Send Message event
    socket.on('send_message', async ({ roomId, text }) => {
      try {
        // Save message to MongoDB
        const newMessage = await Message.create({
          room: roomId,
          sender: socket.user._id,
          text
        });

        const populatedMsg = await newMessage.populate('sender', 'username avatar role');

        // Broadcast message to everyone in the room
        io.to(roomId).emit('message_received', populatedMsg);
      } catch (err) {
        console.error('Error saving socket message:', err.message);
      }
    });

    // Typing indicators
    socket.on('typing', ({ roomId, isTyping }) => {
      socket.to(roomId).emit('typing_status', {
        username: socket.user.username,
        isTyping
      });
    });

    // Disconnect event
    socket.on('disconnect', () => {
      console.log(`Socket Disconnected: User ${socket.user.username}`);
      if (currentRoom) {
        removeUserFromRoom(currentRoom, socket.user.username, io);
      }
    });
  });
};

// Helper function to remove a user from room lists and broadcast the update
const removeUserFromRoom = (roomId, username, io) => {
  if (activeRooms[roomId]) {
    activeRooms[roomId] = activeRooms[roomId].filter(u => u.username !== username);
    
    // Broadcast updated user list
    io.to(roomId).emit('room_users', {
      room: roomId,
      users: activeRooms[roomId]
    });

    // Broadcast status message
    io.to(roomId).emit('user_status', {
      username,
      status: 'left',
      message: `${username} has left the chat`
    });

    // Clean up empty rooms
    if (activeRooms[roomId].length === 0) {
      delete activeRooms[roomId];
    }
  }
};

module.exports = initSockets;
