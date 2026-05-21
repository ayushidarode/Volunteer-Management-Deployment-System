import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';
import { ArrowLeft, Send, Search } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { messageAPI } from '../services/api';

const SOCKET_URL = 'http://localhost:8000';

const MOCK_CONVERSATIONS = [
  {
    partnerId: 'mock-1',
    partnerName: 'Red Cross Relief',
    partnerRole: 'Disaster NGO Coordinator',
    lastMessage: 'Thanks for volunteering! Can you join the briefing tomorrow?',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    unreadCount: 2,
    messages: [
      { id: 'm1-1', senderId: 'mock-1', receiverId: 'user', content: 'Hi there! We saw your profile and you seem like a great fit for our Disaster Relief project.', createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
      { id: 'm1-2', senderId: 'user', receiverId: 'mock-1', content: 'Hello! Yes, I would love to help. What are the next steps?', createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() },
      { id: 'm1-3', senderId: 'mock-1', receiverId: 'user', content: 'Thanks for volunteering! Can you join the briefing tomorrow?', createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
    ]
  },
  {
    partnerId: 'mock-2',
    partnerName: 'GreenPeace Eco Action',
    partnerRole: 'Environmental Campaign Lead',
    lastMessage: 'Great work at the tree planting event! Your hours have been logged.',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    unreadCount: 0,
    messages: [
      { id: 'm2-1', senderId: 'mock-2', receiverId: 'user', content: 'Hello! Are you available for the reforestation project this Saturday?', createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString() },
      { id: 'm2-2', senderId: 'user', receiverId: 'mock-2', content: 'Yes, I registered for it yesterday.', createdAt: new Date(Date.now() - 1000 * 60 * 400).toISOString() },
      { id: 'm2-3', senderId: 'mock-2', receiverId: 'user', content: 'Great work at the tree planting event! Your hours have been logged.', createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
    ]
  },
  {
    partnerId: 'mock-3',
    partnerName: 'UNICEF Education',
    partnerRole: 'Youth Literacy Lead',
    lastMessage: 'We have sent you the training materials for the kids tutoring program.',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    unreadCount: 0,
    messages: [
      { id: 'm3-1', senderId: 'mock-3', receiverId: 'user', content: 'Hi, welcome to the literacy campaign!', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString() },
      { id: 'm3-2', senderId: 'mock-3', receiverId: 'user', content: 'We have sent you the training materials for the kids tutoring program.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString() }
    ]
  },
  {
    partnerId: 'mock-4',
    partnerName: 'Habitat Builder',
    partnerRole: 'Housing Project Coordinator',
    lastMessage: 'Please bring your volunteer ID and wear sturdy shoes at the build site.',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    unreadCount: 0,
    messages: [
      { id: 'm4-1', senderId: 'mock-4', receiverId: 'user', content: 'Hi, looking forward to building homes together!', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() },
      { id: 'm4-2', senderId: 'user', receiverId: 'mock-4', content: 'Hi! What safety gear is provided?', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 36).toISOString() },
      { id: 'm4-3', senderId: 'mock-4', receiverId: 'user', content: 'We provide helmets and gloves. Please bring your volunteer ID and wear sturdy shoes at the build site.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() }
    ]
  },
  {
    partnerId: 'mock-5',
    partnerName: 'Save the Children',
    partnerRole: 'Child Health Outpost Lead',
    lastMessage: 'Thank you for applying. We are reviewing your medical credentials.',
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    unreadCount: 0,
    messages: [
      { id: 'm5-1', senderId: 'mock-5', receiverId: 'user', content: 'Thank you for applying. We are reviewing your medical credentials.', createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString() }
    ]
  }
];

const MessagesView = () => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef(null);

  // Connect socket
  useEffect(() => {
    const s = io(SOCKET_URL);
    setSocket(s);
    if (user?.id) s.emit('register', user.id);

    s.on('newMessage', (msg) => {
      // If message is for the active contact (and not a mock)
      if (activeContact && !activeContact.isMock && (msg.senderId === activeContact.partnerId || msg.receiverId === activeContact.partnerId)) {
        setMessages(prev => [...prev, msg]);
      }
      
      // Update sidebar conversations list
      setConversations(prev => prev.map(c => {
        if (!c.isMock && c.partnerId === msg.senderId) {
          return { ...c, lastMessage: msg.content, lastMessageTime: msg.createdAt, unreadCount: c.unreadCount + 1 };
        }
        return c;
      }));
    });

    return () => s.disconnect();
  }, [user, activeContact]);

  // Load conversations
  useEffect(() => {
    const load = async () => {
      try {
        const res = await messageAPI.getConversations();
        const realConvs = res.data.conversations || [];
        
        // Merge with mock conversations to ensure 5 chattings
        const combined = [...realConvs];
        MOCK_CONVERSATIONS.forEach(mock => {
          if (!combined.some(c => c.partnerId === mock.partnerId)) {
            // Find if there is a local storage override for lastMessage
            const stored = localStorage.getItem(`chat_${mock.partnerId}`);
            let lastMsg = mock.lastMessage;
            let lastTime = mock.lastMessageTime;
            
            if (stored) {
              const parsed = JSON.parse(stored);
              if (parsed.length > 0) {
                const last = parsed[parsed.length - 1];
                lastMsg = last.content;
                lastTime = last.createdAt;
              }
            }

            combined.push({
              partnerId: mock.partnerId,
              partnerName: mock.partnerName,
              partnerRole: mock.partnerRole,
              lastMessage: lastMsg,
              lastMessageTime: lastTime,
              unreadCount: mock.unreadCount,
              isMock: true
            });
          }
        });

        setConversations(combined);
        if (combined.length > 0 && !activeContact) {
          setActiveContact(combined[0]);
        }
      } catch (err) {
        console.error(err);
        // Fallback to only mocks on error
        const mockOnly = MOCK_CONVERSATIONS.map(m => {
          const stored = localStorage.getItem(`chat_${m.partnerId}`);
          let lastMsg = m.lastMessage;
          let lastTime = m.lastMessageTime;
          
          if (stored) {
            const parsed = JSON.parse(stored);
            if (parsed.length > 0) {
              const last = parsed[parsed.length - 1];
              lastMsg = last.content;
              lastTime = last.createdAt;
            }
          }
          return { ...m, lastMessage: lastMsg, lastMessageTime: lastTime, isMock: true };
        });
        setConversations(mockOnly);
        if (mockOnly.length > 0 && !activeContact) {
          setActiveContact(mockOnly[0]);
        }
      }
    };
    load();
  }, []);

  // Load chat when active contact changes
  useEffect(() => {
    if (!activeContact) return;
    
    if (activeContact.isMock) {
      const stored = localStorage.getItem(`chat_${activeContact.partnerId}`);
      if (stored) {
        setMessages(JSON.parse(stored));
      } else {
        const defaultMessages = MOCK_CONVERSATIONS.find(m => m.partnerId === activeContact.partnerId)?.messages || [];
        setMessages(defaultMessages);
      }
      
      // Clear unread count for mock locally
      setConversations(prev => prev.map(c => {
        if (c.partnerId === activeContact.partnerId) {
          return { ...c, unreadCount: 0 };
        }
        return c;
      }));
    } else {
      const loadChat = async () => {
        try {
          const res = await messageAPI.getChat(activeContact.partnerId);
          setMessages(res.data.messages || []);
        } catch (err) { console.error(err); }
      };
      loadChat();
    }
  }, [activeContact]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContact) return;

    const userMessage = {
      id: Date.now().toString(),
      senderId: user?.id || 'user',
      receiverId: activeContact.partnerId,
      content: newMessage,
      createdAt: new Date().toISOString()
    };

    if (activeContact.isMock) {
      // Append user message locally
      const currentStored = localStorage.getItem(`chat_${activeContact.partnerId}`);
      const currentList = currentStored ? JSON.parse(currentStored) : (MOCK_CONVERSATIONS.find(m => m.partnerId === activeContact.partnerId)?.messages || []);
      
      const updatedMessages = [...currentList, userMessage];
      setMessages(updatedMessages);
      localStorage.setItem(`chat_${activeContact.partnerId}`, JSON.stringify(updatedMessages));

      // Update last message in sidebar
      setConversations(prev => prev.map(c => {
        if (c.partnerId === activeContact.partnerId) {
          return { ...c, lastMessage: newMessage, lastMessageTime: new Date().toISOString() };
        }
        return c;
      }));

      const typedMessage = newMessage;
      setNewMessage('');

      // Trigger automatic simulation reply after 1.5 seconds
      setTimeout(() => {
        const replies = [
          "Thank you for contacting Red Cross! A volunteer team coordinator will review your request and get back to you shortly.",
          "Thanks for checking in with GreenPeace! We received your message and will update you about our upcoming weekend forest projects.",
          "Received! Thank you for supporting UNICEF literacy programs. We are processing training registrations and will contact you soon.",
          "Thanks for reaching out! Safety gloves and hard hats are provided at the Habitat project site. Sturdy shoes are required.",
          "Hello from Save the Children! We have received your query. A deployment officer will contact you within 24 hours."
        ];
        
        const mockIndices = { 'mock-1': 0, 'mock-2': 1, 'mock-3': 2, 'mock-4': 3, 'mock-5': 4 };
        const index = mockIndices[activeContact.partnerId] ?? 0;
        const replyText = replies[index];

        const systemReply = {
          id: (Date.now() + 1).toString(),
          senderId: activeContact.partnerId,
          receiverId: user?.id || 'user',
          content: replyText,
          createdAt: new Date().toISOString()
        };

        const reReadStored = localStorage.getItem(`chat_${activeContact.partnerId}`);
        const newestList = reReadStored ? JSON.parse(reReadStored) : updatedMessages;
        const withSystemReply = [...newestList, systemReply];
        
        setMessages(withSystemReply);
        localStorage.setItem(`chat_${activeContact.partnerId}`, JSON.stringify(withSystemReply));

        setConversations(prev => prev.map(c => {
          if (c.partnerId === activeContact.partnerId) {
            return { ...c, lastMessage: replyText, lastMessageTime: new Date().toISOString() };
          }
          return c;
        }));
      }, 1500);

    } else {
      if (!socket) return;
      
      socket.emit('sendMessage', {
        senderId: user.id,
        receiverId: activeContact.partnerId,
        content: newMessage
      });

      // Optimistic update
      setMessages(prev => [...prev, userMessage]);
      setNewMessage('');
    }
  };

  const filteredConversations = conversations.filter(c => 
    c.partnerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const backLink = user?.role === 'ngo' ? '/ngo/dashboard' : '/volunteer/dashboard';

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link to={backLink} style={{ padding: '0.5rem', backgroundColor: 'var(--color-surface)', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
          <ArrowLeft size={20} color="var(--color-text-primary)" />
        </Link>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>Messages</h1>
      </div>

      <div className="card" style={{ flex: 1, display: 'flex', overflow: 'hidden', padding: 0 }}>
        {/* Contacts Sidebar */}
        <div style={{ width: '300px', borderRight: '1px solid var(--color-border)', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-surface)' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>
            <div style={{ position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
              <input 
                type="text" 
                placeholder="Search messages..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ width: '100%', padding: '0.5rem 1rem 0.5rem 2.25rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-main)', outline: 'none' }} 
              />
            </div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {filteredConversations.length === 0 ? (
              <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>No conversations found.</p>
            ) : (
              filteredConversations.map(c => (
                <div key={c.partnerId} onClick={() => setActiveContact(c)} style={{ display: 'flex', gap: '1rem', padding: '1rem', cursor: 'pointer', backgroundColor: activeContact?.partnerId === c.partnerId ? 'var(--color-primary-light)' : 'transparent', borderBottom: '1px solid var(--color-border)', transition: 'all 0.2s' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: c.isMock ? 'var(--color-primary)' : 'var(--color-secondary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', flexShrink: 0 }}>
                    {c.partnerName?.charAt(0) || '?'}
                  </div>
                  <div style={{ flex: 1, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{c.partnerName}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0 }}>{c.lastMessage}</p>
                  </div>
                  {c.unreadCount > 0 && (
                    <div style={{ width: '20px', height: '20px', borderRadius: '50%', backgroundColor: 'var(--color-danger)', color: 'white', fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', alignSelf: 'center' }}>
                      {c.unreadCount}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg-main)' }}>
          {activeContact ? (
            <>
              <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: activeContact.isMock ? 'var(--color-primary)' : 'var(--color-secondary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                  {activeContact.partnerName?.charAt(0)}
                </div>
                <div>
                  <h3 style={{ fontSize: '1rem', margin: 0 }}>{activeContact.partnerName}</h3>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-success)', margin: 0, fontWeight: 500 }}>
                    {activeContact.partnerRole || 'NGO Coordinator'}
                  </p>
                </div>
              </div>

              <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg, index) => {
                  const isUser = msg.senderId === user?.id || msg.senderId === 'user';
                  return (
                    <div key={msg.id || index} style={{ alignSelf: isUser ? 'flex-end' : 'flex-start', maxWidth: '70%', animation: 'fadeIn 0.25s ease' }}>
                      <div style={{ 
                        backgroundColor: isUser ? 'var(--color-primary)' : 'var(--color-surface)', 
                        color: isUser ? 'white' : 'var(--color-text-primary)', 
                        padding: '0.75rem 1rem', 
                        borderRadius: isUser ? '1.25rem 1.25rem 0.25rem 1.25rem' : '1.25rem 1.25rem 1.25rem 0.25rem', 
                        boxShadow: 'var(--shadow-sm)',
                        fontSize: '0.9rem',
                        lineHeight: 1.4
                      }}>
                        {msg.content}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--color-text-tertiary)', textAlign: isUser ? 'right' : 'left', marginTop: '0.35rem' }}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={handleSendMessage} style={{ padding: '1.25rem', borderTop: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)', display: 'flex', gap: '1rem' }}>
                <input 
                  type="text" 
                  placeholder="Type a message..." 
                  value={newMessage} 
                  onChange={(e) => setNewMessage(e.target.value)} 
                  style={{ flex: 1, padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', outline: 'none', backgroundColor: 'var(--color-bg-main)', color: 'var(--color-text-primary)', fontSize: '0.9rem' }} 
                />
                <button 
                  type="submit" 
                  disabled={!newMessage.trim()} 
                  style={{ width: '46px', height: '46px', borderRadius: '50%', backgroundColor: newMessage.trim() ? 'var(--color-primary)' : 'var(--color-border)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: newMessage.trim() ? 'pointer' : 'default', transition: 'all 0.2s', flexShrink: 0 }}
                >
                  <Send size={18} style={{ marginLeft: '2px' }} />
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-tertiary)' }}>
              <p>Select a conversation to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesView;
