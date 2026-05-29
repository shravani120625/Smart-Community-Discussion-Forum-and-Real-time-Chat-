import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSocket } from '../sockets/socket';
import { messagesAPI } from '../services/api';
import { MessageSquare, Send, Users, AlertCircle, Sparkles, Hash } from 'lucide-react';

const Chat = () => {
  const { user } = useAuth();
  const socket = getSocket();

  const [rooms] = useState(['general', 'tech', 'showcase', 'random']);
  const [activeRoom, setActiveRoom] = useState('general');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [roomUsers, setRoomUsers] = useState([]);
  const [typingUser, setTypingUser] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [error, setError] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Fetch Room History & Sync Socket Room Joining
  useEffect(() => {
    const joinRoomAndLoadLogs = async () => {
      if (!socket) {
        setError('Real-time connection is not active. Try logging in again.');
        return;
      }

      setError('');
      setLoadingHistory(true);
      
      try {
        // Fetch historic logs from MongoDB
        const res = await messagesAPI.getMessages(activeRoom);
        setMessages(res.data.data);
      } catch (err) {
        console.error('Failed to load message history:', err);
        setError('Could not load chat history.');
      } finally {
        setLoadingHistory(false);
      }

      // Tell Socket server we joined this room
      socket.emit('join_room', { roomId: activeRoom });
    };

    joinRoomAndLoadLogs();

    // Clean up: Leave room before switching or unmounting
    return () => {
      if (socket) {
        socket.emit('leave_room', { roomId: activeRoom });
      }
      setRoomUsers([]);
      setTypingUser('');
    };
  }, [activeRoom, socket]);

  // 2. Establish Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    // Listen for incoming messages
    socket.on('message_received', (msg) => {
      if (msg.room === activeRoom) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    // Listen for online users in current room
    socket.on('room_users', ({ room, users }) => {
      if (room === activeRoom) {
        setRoomUsers(users);
      }
    });

    // Listen for status alerts (joins/leaves)
    socket.on('user_status', ({ username, status, message }) => {
      // Append a virtual system message to the local list
      setMessages((prev) => [
        ...prev,
        {
          _id: `sys-${Date.now()}-${username}`,
          isSystemMessage: true,
          text: message,
          createdAt: new Date().toISOString()
        }
      ]);
    });

    // Listen for typing notifications
    socket.on('typing_status', ({ username, isTyping }) => {
      if (isTyping) {
        setTypingUser(username);
      } else {
        setTypingUser('');
      }
    });

    return () => {
      socket.off('message_received');
      socket.off('room_users');
      socket.off('user_status');
      socket.off('typing_status');
    };
  }, [socket, activeRoom]);

  // Scroll on message updates
  useEffect(() => {
    scrollToBottom();
  }, [messages, typingUser]);

  // 3. Handle Message Dispatch
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim() || !socket) return;

    // Send via socket
    socket.emit('send_message', {
      roomId: activeRoom,
      text: inputText
    });

    // Clear text and stop typing state
    setInputText('');
    socket.emit('typing', { roomId: activeRoom, isTyping: false });
  };

  // 4. Handle Typing Indicator
  const handleInputChange = (e) => {
    setInputText(e.target.value);
    if (!socket) return;

    // Emit typing trigger
    socket.emit('typing', { roomId: activeRoom, isTyping: true });

    // Cancel existing timeout
    if (typingTimeout) clearTimeout(typingTimeout);

    // Set new timeout to clear typing state after 2 seconds of inactivity
    const timeout = setTimeout(() => {
      socket.emit('typing', { roomId: activeRoom, isTyping: false });
    }, 2000);

    setTypingTimeout(timeout);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 h-[82vh] flex gap-6 relative">
      
      {/* Left sidebar: Channel selection */}
      <div className="w-60 shrink-0 hidden md:flex flex-col glass-panel border border-white/5 rounded-2xl p-4 overflow-y-auto">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 px-2">Channels</h3>
        <div className="flex flex-col gap-1">
          {rooms.map((room) => (
            <button
              key={room}
              onClick={() => setActiveRoom(room)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-left cursor-pointer ${
                activeRoom === room
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Hash size={16} className={activeRoom === room ? 'text-brand-400' : 'text-slate-500'} />
              <span>#{room}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Center panel: Main Chat Feed */}
      <div className="flex-1 flex flex-col glass-panel border border-white/5 rounded-2xl overflow-hidden h-full">
        
        {/* Chat Room Header */}
        <div className="bg-slate-900/50 border-b border-white/5 px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="bg-brand-500/10 text-brand-400 p-1.5 rounded-lg border border-brand-500/25">
              <Hash size={18} />
            </span>
            <div>
              <h2 className="text-base font-bold text-white uppercase">#{activeRoom}</h2>
              <p className="text-slate-400 text-xs mt-0.5">Real-time developer forum lounge</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-slate-400 text-sm">
            <Users size={16} className="text-brand-400" />
            <span className="font-semibold text-slate-300">{roomUsers.length}</span> online
          </div>
        </div>

        {/* Messages scroll area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-xl flex items-center gap-2 text-sm">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {loadingHistory ? (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <span className="w-8 h-8 border-2 border-brand-500/30 border-t-brand-500 rounded-full animate-spin"></span>
              <p className="text-slate-500 text-xs">Retrieving database logs...</p>
            </div>
          ) : messages.length > 0 ? (
            messages.map((msg) => {
              if (msg.isSystemMessage) {
                return (
                  <div key={msg._id} className="flex justify-center my-2">
                    <span className="text-[10px] bg-slate-900/80 border border-white/5 text-slate-500 px-3 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1">
                      <Sparkles size={10} className="text-brand-400 pulse-active" />
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isMe = msg.sender?._id === user?.id || msg.sender?.id === user?.id || msg.sender === user?.id;

              return (
                <div key={msg._id} className={`flex gap-3 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}>
                  {!isMe && (
                    <img
                      src={msg.sender?.avatar}
                      alt={msg.sender?.username}
                      className="w-8 h-8 rounded-full bg-slate-800 shrink-0 self-end"
                    />
                  )}
                  <div className="flex flex-col">
                    {!isMe && (
                      <span className="text-slate-500 text-[10px] ml-1 mb-1 font-semibold">
                        {msg.sender?.username || 'user'}
                      </span>
                    )}
                    <div
                      className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        isMe
                          ? 'bg-brand-600 text-white rounded-br-none shadow-md shadow-brand-500/5'
                          : 'bg-slate-900/60 border border-white/5 text-slate-200 rounded-bl-none'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className={`text-[9px] text-slate-600 mt-1 ${isMe ? 'text-right mr-1' : 'ml-1'}`}>
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-500">
              <MessageSquare size={36} className="text-slate-600 mb-2" />
              <p className="text-sm font-semibold">No messages in #{activeRoom} yet</p>
              <p className="text-xs text-slate-600 mt-0.5">Send a message to start the real-time feed.</p>
            </div>
          )}

          {/* Typing Indicator Bubble */}
          {typingUser && (
            <div className="flex gap-2 items-center text-xs text-slate-500 bg-slate-900/30 px-3 py-1.5 rounded-full border border-white/5 w-fit">
              <span className="flex gap-0.5">
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
              </span>
              <span><span className="font-bold text-slate-400">{typingUser}</span> is typing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input message form */}
        <form onSubmit={handleSendMessage} className="p-4 bg-slate-900/40 border-t border-white/5 flex gap-2 shrink-0">
          <input
            type="text"
            ref={inputRef}
            className="flex-1 bg-slate-900/80 border border-white/10 rounded-xl px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
            placeholder={`Message #${activeRoom}...`}
            value={inputText}
            onChange={handleInputChange}
            required
            autoComplete="off"
          />
          <button
            type="submit"
            className="bg-brand-500 hover:bg-brand-600 text-white rounded-xl px-5 py-3 transition-all cursor-pointer flex items-center justify-center shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25"
          >
            <Send size={16} />
          </button>
        </form>

      </div>

      {/* Right panel: Active members panel */}
      <div className="w-56 shrink-0 hidden lg:flex flex-col glass-panel border border-white/5 rounded-2xl p-4 overflow-y-auto">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 px-2 flex items-center gap-1.5">
          <Users size={14} className="text-brand-400" />
          Active In Room
        </h3>
        <div className="flex flex-col gap-2">
          {roomUsers.map((rUser) => (
            <div key={rUser.id || rUser.username} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-slate-950/20 border border-white/5">
              <div className="relative">
                <img
                  src={rUser.avatar}
                  alt={rUser.username}
                  className="w-8 h-8 rounded-full bg-slate-800"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-slate-950 rounded-full"></span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-200 truncate max-w-[100px]">{rUser.username}</span>
                <span className="text-[8px] text-brand-400 font-extrabold uppercase tracking-wider">{rUser.role}</span>
              </div>
            </div>
          ))}
          {roomUsers.length === 0 && (
            <span className="text-xs text-slate-500 text-center py-4">Syncing online presence...</span>
          )}
        </div>
      </div>

    </div>
  );
};

export default Chat;
