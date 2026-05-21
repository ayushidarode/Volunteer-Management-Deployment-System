const { Message, User } = require('../models');

// GET /api/messages/conversations  (list unique conversations)
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all messages where user is sender or receiver
    const messages = await Message.find({
      $or: [
        { senderId: userId },
        { receiverId: userId }
      ]
    })
    .populate('senderId', 'name email role')
    .populate('receiverId', 'name email role')
    .sort({ createdAt: -1 });

    // Group by conversation partner
    const conversationMap = {};
    messages.forEach(msg => {
      const partner = msg.senderId._id.toString() === userId.toString() ? msg.receiverId : msg.senderId;
      const partnerId = partner._id.toString();
      
      if (!conversationMap[partnerId]) {
        conversationMap[partnerId] = {
          partnerId,
          partnerName: partner.name,
          partnerRole: partner.role,
          lastMessage: msg.content,
          lastMessageTime: msg.createdAt,
          unreadCount: 0
        };
      }
      if (msg.receiverId._id.toString() === userId.toString() && !msg.isRead) {
        conversationMap[partnerId].unreadCount++;
      }
    });

    res.json({ conversations: Object.values(conversationMap) });
  } catch (error) {
    console.error('GetConversations error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/messages/:partnerId  (get chat with a user)
exports.getChat = async (req, res) => {
  try {
    const userId = req.user.id;
    const partnerId = req.params.partnerId;

    const messages = await Message.find({
      $or: [
        { senderId: userId, receiverId: partnerId },
        { senderId: partnerId, receiverId: userId }
      ]
    }).sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { senderId: partnerId, receiverId: userId, isRead: false },
      { isRead: true }
    );

    res.json({ messages });
  } catch (error) {
    console.error('GetChat error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// POST /api/messages  (send message — REST fallback; Socket.io is primary)
exports.send = async (req, res) => {
  try {
    const { receiverId, content } = req.body;

    const message = new Message({
      senderId: req.user.id,
      receiverId,
      content
    });

    await message.save();
    res.status(201).json({ message: message });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
