const Message = require('../models/Message');

// @desc    Get message logs for a specific room
// @route   GET /api/messages/:room
// @access  Private
exports.getMessages = async (req, res) => {
  try {
    const { room } = req.params;
    const messages = await Message.find({ room })
      .populate('sender', 'username avatar')
      .sort({ createdAt: 1 })
      .limit(100); // return last 100 messages

    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
