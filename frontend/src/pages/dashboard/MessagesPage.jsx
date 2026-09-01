import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Search, ArrowLeft, MoreVertical, Phone, BadgeCheck, Circle } from 'lucide-react';
import { fetchConversations, fetchMessages, sendMessage, addMessage } from '../../store/slices/messageSlice';
import { formatDate } from '../../utils/constants';
import io from 'socket.io-client';

let socket;

export default function MessagesPage() {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { conversations, messages, loading } = useSelector(s => s.messages);

  const [activeUserId, setActiveUserId] = useState(userId || null);
  const [activeUser, setActiveUser] = useState(null);
  const [text, setText] = useState('');
  const [search, setSearch] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  // Init socket
  useEffect(() => {
    if (!user) return;
    const apiBase = import.meta.env.VITE_API_URL || '';
    const serverURL = import.meta.env.VITE_SOCKET_URL || 
      (apiBase.startsWith('http') ? apiBase.replace(/\/api\/?$/, '') : window.location.origin);

    try {
      socket = io(serverURL, {
        auth: { token: localStorage.getItem('token') },
        transports: ['websocket', 'polling'],
        reconnectionAttempts: 5,
        timeout: 10000,
      });

      socket.emit('join', user._id);
      socket.on('receiveMessage', msg => dispatch(addMessage(msg)));
      socket.on('onlineUsers', users => setOnlineUsers(users));
      socket.on('userTyping', ({ senderId }) => {
        if (senderId === activeUserId) {
          setIsTyping(true);
          clearTimeout(typingTimeout.current);
          typingTimeout.current = setTimeout(() => setIsTyping(false), 2000);
        }
      });
      socket.on('connect_error', (err) => {
        console.warn('Socket connection note:', err.message);
      });
    } catch (err) {
      console.warn('Socket init note:', err);
    }

    return () => { socket?.disconnect(); };
  }, [user]);

  useEffect(() => { dispatch(fetchConversations()); }, [dispatch]);

  useEffect(() => {
    if (activeUserId) {
      dispatch(fetchMessages(activeUserId));
      const conv = conversations.find(c => c.otherUser?._id === activeUserId);
      if (conv) setActiveUser(conv.otherUser);
    }
  }, [activeUserId, dispatch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async e => {
    e.preventDefault();
    if (!text.trim() || !activeUserId) return;
    const msgText = text;
    setText('');
    await dispatch(sendMessage({ receiverId: activeUserId, content: msgText }));
  };

  const handleTyping = e => {
    setText(e.target.value);
    if (socket && activeUserId) {
      socket.emit('typing', { senderId: user._id, receiverId: activeUserId });
    }
  };

  const filteredConvs = conversations.filter(c =>
    c.otherUser?.name?.toLowerCase().includes(search.toLowerCase())
  );

  const isOnline = id => onlineUsers.includes(id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="card overflow-hidden" style={{ height: 'calc(100vh - 140px)', minHeight: '500px' }}>
        <div className="flex h-full">

          {/* Sidebar — Conversations */}
          <div className={`w-full md:w-80 border-r border-[var(--border-color)] flex flex-col shrink-0 ${activeUserId ? 'hidden md:flex' : 'flex'}`}>
            <div className="p-4 border-b border-[var(--border-color)]">
              <h2 className="font-display font-semibold text-lg mb-3">Messages</h2>
              <div className="relative">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input value={search} onChange={e => setSearch(e.target.value)}
                  placeholder="Search conversations..."
                  className="input pl-8 py-2 text-sm" />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {filteredConvs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 text-center p-6">
                  <div className="w-16 h-16 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center">
                    <Send size={24} className="text-[var(--text-secondary)]" />
                  </div>
                  <p className="text-sm text-[var(--text-secondary)]">No conversations yet. Contact a seller to start chatting!</p>
                </div>
              ) : filteredConvs.map(conv => {
                const other = conv.otherUser;
                const isActive = activeUserId === other?._id;
                return (
                  <button key={conv._id}
                    onClick={() => { setActiveUserId(other._id); setActiveUser(other); }}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-[var(--bg-tertiary)] transition-colors border-b border-[var(--border-color)] text-left ${isActive ? 'bg-indigo-50 dark:bg-indigo-900/20 border-l-2 border-l-indigo-500' : ''}`}>
                    <div className="relative shrink-0">
                      <img src={other?.avatar?.url || `https://ui-avatars.com/api/?name=${other?.name}&background=6366f1&color=fff`}
                        alt={other?.name} className="w-11 h-11 rounded-full object-cover" />
                      {isOnline(other?._id) && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[var(--bg-primary)]" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="font-semibold text-sm truncate">{other?.name}</span>
                        <span className="text-xs text-[var(--text-secondary)] shrink-0 ml-2">
                          {formatDate(conv.lastMessage?.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] truncate">
                        {conv.lastMessage?.sender === user?._id ? 'You: ' : ''}
                        {conv.lastMessage?.content}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-indigo-500 text-white text-xs font-bold rounded-full flex items-center justify-center shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Area */}
          <div className={`flex-1 flex flex-col ${!activeUserId ? 'hidden md:flex' : 'flex'}`}>
            {!activeUserId ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center p-8">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-2xl shadow-indigo-500/20">
                  <Send size={36} className="text-white" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-xl mb-2">Your Messages</h3>
                  <p className="text-[var(--text-secondary)] text-sm">Select a conversation or contact a seller from a product listing</p>
                </div>
              </div>
            ) : (
              <>
                {/* Chat Header */}
                <div className="flex items-center gap-3 p-4 border-b border-[var(--border-color)]">
                  <button onClick={() => setActiveUserId(null)} className="md:hidden p-1.5 rounded-lg hover:bg-[var(--bg-tertiary)] transition-colors">
                    <ArrowLeft size={20} />
                  </button>
                  <div className="relative">
                    <img src={activeUser?.avatar?.url || `https://ui-avatars.com/api/?name=${activeUser?.name}&background=6366f1&color=fff`}
                      alt={activeUser?.name} className="w-10 h-10 rounded-full object-cover" />
                    {isOnline(activeUserId) && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[var(--bg-primary)]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm">{activeUser?.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {isOnline(activeUserId) ? <span className="text-green-500">Online</span> : `Last seen ${formatDate(activeUser?.lastSeen)}`}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {loading ? (
                    <div className="flex justify-center py-8">
                      <div className="w-8 h-8 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-8 text-[var(--text-secondary)] text-sm">
                      No messages yet. Say hello! 👋
                    </div>
                  ) : messages.map((msg, i) => {
                    const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
                    return (
                      <motion.div key={msg._id || i}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] ${isMine ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                          {msg.product && (
                            <div className="text-xs px-3 py-2 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--text-secondary)] mb-1">
                              📦 Re: {msg.product?.title}
                            </div>
                          )}
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-br-md'
                              : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] rounded-bl-md'
                          }`}>
                            {msg.content}
                          </div>
                          <span className="text-xs text-[var(--text-secondary)] px-1">{formatDate(msg.createdAt)}</span>
                        </div>
                      </motion.div>
                    );
                  })}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-[var(--bg-tertiary)] rounded-2xl rounded-bl-md px-4 py-3 flex gap-1">
                        {[0,1,2].map(i => (
                          <motion.div key={i} animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                            className="w-2 h-2 bg-[var(--text-secondary)] rounded-full" />
                        ))}
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 border-t border-[var(--border-color)] flex gap-3">
                  <input value={text} onChange={handleTyping}
                    placeholder="Type a message..."
                    className="flex-1 input py-3 text-sm" />
                  <button type="submit" disabled={!text.trim()}
                    className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 text-white rounded-xl hover:opacity-90 transition-all disabled:opacity-40 shrink-0">
                    <Send size={18} />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
