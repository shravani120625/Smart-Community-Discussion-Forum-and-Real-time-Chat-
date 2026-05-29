const express = require('express');
const {
  getDiscussions,
  getDiscussion,
  createDiscussion,
  updateDiscussion,
  deleteDiscussion,
  voteDiscussion
} = require('../controllers/discussionController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getDiscussions)
  .post(protect, createDiscussion);

router.route('/:id')
  .get(getDiscussion)
  .put(protect, updateDiscussion)
  .delete(protect, deleteDiscussion);

router.post('/:id/vote', protect, voteDiscussion);

module.exports = router;
