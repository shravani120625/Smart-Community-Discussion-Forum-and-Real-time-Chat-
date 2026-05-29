const express = require('express');
const { getComments, createComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .post(protect, createComment);

router.route('/:discussionId')
  .get(getComments);

router.route('/:id')
  .delete(protect, deleteComment);

module.exports = router;
