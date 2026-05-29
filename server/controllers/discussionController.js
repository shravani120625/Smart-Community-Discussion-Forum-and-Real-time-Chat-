const Discussion = require('../models/Discussion');
const Comment = require('../models/Comment');

// @desc    Get all discussions (with search & filters)
// @route   GET /api/discussions
// @access  Public
exports.getDiscussions = async (req, res) => {
  try {
    const { category, tag, search } = req.query;
    let query = {};

    if (category) {
      query.category = category;
    }

    if (tag) {
      query.tags = tag;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }

    const discussions = await Discussion.find(query)
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: discussions.length, data: discussions });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get single discussion details
// @route   GET /api/discussions/:id
// @access  Public
exports.getDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.param.id || req.params.id)
      .populate('author', 'username avatar');

    if (!discussion) {
      return res.status(404).json({ success: false, error: 'Discussion not found' });
    }

    res.status(200).json({ success: true, data: discussion });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create new discussion
// @route   POST /api/discussions
// @access  Private
exports.createDiscussion = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;

    const discussion = await Discussion.create({
      title,
      content,
      category,
      tags: tags ? tags.filter(t => t.trim() !== '') : [],
      author: req.user.id
    });

    const populatedDiscussion = await discussion.populate('author', 'username avatar');

    res.status(201).json({ success: true, data: populatedDiscussion });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Update discussion
// @route   PUT /api/discussions/:id
// @access  Private
exports.updateDiscussion = async (req, res) => {
  try {
    let discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, error: 'Discussion not found' });
    }

    // Check if user is author or mod/admin
    if (discussion.author.toString() !== req.user.id && req.user.role === 'MEMBER') {
      return res.status(403).json({ success: false, error: 'Not authorized to edit this post' });
    }

    discussion = await Discussion.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('author', 'username avatar');

    res.status(200).json({ success: true, data: discussion });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete discussion
// @route   DELETE /api/discussions/:id
// @access  Private
exports.deleteDiscussion = async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, error: 'Discussion not found' });
    }

    // Check if user is author or mod/admin
    if (discussion.author.toString() !== req.user.id && req.user.role === 'MEMBER') {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this post' });
    }

    await Discussion.deleteOne({ _id: req.params.id });
    await Comment.deleteMany({ discussion: req.params.id }); // cascade delete comments

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Vote on discussion
// @route   POST /api/discussions/:id/vote
// @access  Private
exports.voteDiscussion = async (req, res) => {
  try {
    const { type } = req.body; // 'upvote' or 'downvote'
    const userId = req.user.id;
    const discussion = await Discussion.findById(req.params.id);

    if (!discussion) {
      return res.status(404).json({ success: false, error: 'Discussion not found' });
    }

    const hasUpvoted = discussion.upvotes.includes(userId);
    const hasDownvoted = discussion.downvotes.includes(userId);

    if (type === 'upvote') {
      if (hasUpvoted) {
        // Remove upvote
        discussion.upvotes.pull(userId);
      } else {
        // Add upvote, remove downvote if exists
        discussion.upvotes.push(userId);
        discussion.downvotes.pull(userId);
      }
    } else if (type === 'downvote') {
      if (hasDownvoted) {
        // Remove downvote
        discussion.downvotes.pull(userId);
      } else {
        // Add downvote, remove upvote if exists
        discussion.downvotes.push(userId);
        discussion.upvotes.pull(userId);
      }
    }

    await discussion.save();
    
    // Return votes count and status
    res.status(200).json({
      success: true,
      upvotes: discussion.upvotes,
      downvotes: discussion.downvotes,
      score: discussion.upvotes.length - discussion.downvotes.length
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
