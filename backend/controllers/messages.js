const { Message, Notification } = require('../models/index');
const User = require('../models/User');

const getConversationId = (id1, id2) => {
  return [id1.toString(), id2.toString()].sort().join('_');
};

// @desc    Get all conversations
// @route   GET /api/messages/conversations
exports.getConversations = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const conversations = await Message.aggregate([
      {
        $match: {
          $or: [{ sender: userId }, { receiver: userId }],
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        $group: {
          _id: '$conversation',
          lastMessage: { $first: '$$ROOT' },
          unreadCount: {
            $sum: {
              $cond: [{ $and: [{ $eq: ['$receiver', userId] }, { $eq: ['$isRead', false] }] }, 1, 0],
            },
          },
        },
      },
      { $sort: { 'lastMessage.createdAt': -1 } },
    ]);

    // Populate user data
    const populated = await Promise.all(
      conversations.map(async (conv) => {
        const otherId = conv.lastMessage.sender.equals(userId)
          ? conv.lastMessage.receiver
          : conv.lastMessage.sender;
        const otherUser = await User.findById(otherId).select('name avatar isActive lastSeen');
        return { ...conv, otherUser };
      })
    );

    res.json({ success: true, conversations: populated });
  } catch (err) {
    next(err);
  }
};

// @desc    Get messages in conversation
// @route   GET /api/messages/:userId
exports.getMessages = async (req, res, next) => {
  try {
    const conversationId = getConversationId(req.user._id, req.params.userId);

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'name avatar')
      .populate('product', 'title price images')
      .sort({ createdAt: 1 });

    // Mark messages as read
    await Message.updateMany(
      { conversation: conversationId, receiver: req.user._id, isRead: false },
      { isRead: true }
    );

    res.json({ success: true, messages });
  } catch (err) {
    next(err);
  }
};

// @desc    Send message
// @route   POST /api/messages
exports.sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, productId, messageType = 'text', offerAmount } = req.body;

    if (!receiverId || !content) {
      return res.status(400).json({ success: false, message: 'Receiver and content are required.' });
    }

    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found.' });
    }

    const conversationId = getConversationId(req.user._id, receiverId);

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user._id,
      receiver: receiverId,
      content,
      product: productId || undefined,
      messageType,
      offerAmount: offerAmount || undefined,
    });

    await message.populate('sender', 'name avatar');
    if (productId) await message.populate('product', 'title price images');

    // Create notification
    await Notification.create({
      user: receiverId,
      title: 'New Message',
      message: `${req.user.name}: ${content.substring(0, 50)}${content.length > 50 ? '...' : ''}`,
      type: 'message',
      relatedUser: req.user._id,
      link: `/messages/${req.user._id}`,
    });

    // Emit via socket
    const io = req.app.get('io');
    if (io) {
      io.to(receiverId.toString()).emit('receiveMessage', message);
      io.to(receiverId.toString()).emit('newNotification', { type: 'message' });
    }

    res.status(201).json({ success: true, message });
  } catch (err) {
    next(err);
  }
};

// @desc    Get unread message count
// @route   GET /api/messages/unread/count
exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false,
    });
    res.json({ success: true, count });
  } catch (err) {
    next(err);
  }
};
