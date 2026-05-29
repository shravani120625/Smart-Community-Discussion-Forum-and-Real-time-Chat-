const Comment = require('../models/Comment');
const Discussion = require('../models/Discussion');

// @desc    Get comments for a specific discussion
// @route   GET /api/comments/:discussionId
// @access  Public
exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ discussion: req.params.discussionId })
      .populate('author', 'username avatar')
      .sort({ createdAt: 1 });

    res.status(200).json({ success: true, count: comments.length, data: comments });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Add a comment (or reply) to a discussion
// @route   POST /api/comments
// @access  Private
exports.createComment = async (req, res) => {
  try {
    const { content, discussionId, parentCommentId } = req.body;

    // Check if discussion exists
    const discussion = await Discussion.findById(discussionId);
    if (!discussion) {
      return res.status(404).json({ success: false, error: 'Discussion not found' });
    }

    const comment = await Comment.create({
      content,
      discussion: discussionId,
      author: req.user.id,
      parentComment: parentCommentId || null
    });

    const populatedComment = await comment.populate('author', 'username avatar');

    res.status(201).json({ success: true, data: populatedComment });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ success: false, error: 'Comment not found' });
    }

    // Check permissions (author or admin/mod)
    if (comment.author.toString() !== req.user.id && req.user.role === 'MEMBER') {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this comment' });
    }

    // Find and delete sub-comments (optional, or let them remain orphaned but standard behavior is deleting replies recursively or mapping parent to null. Let's delete replies recursively for neatness)
    await Comment.deleteMany({ parentComment: req.params.id });
    await Comment.deleteOne({ _id: req.params.id });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
