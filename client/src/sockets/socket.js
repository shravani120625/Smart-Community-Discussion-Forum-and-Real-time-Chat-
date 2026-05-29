import { io } from 'socket.io-client';

let socket = null;

export const connectSocket = (token) => {
  if (socket) return socket;

  // Connection options: send JWT in handshake auth payload
  socket = io(window.location.origin === 'http://localhost:5173' ? 'http://localhost:5000' : '/', {
    auth: {
      token
    },
    autoConnect: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 2000
  });

  socket.on('connect', () => {
    console.log('Socket.IO connected successfully!');
  });

  socket.on('connect_error', (err) => {
    console.error('Socket connection error:', err.message);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('Socket.IO disconnected.');
  }
};

export const getSocket = () => {
  return socket;
};
