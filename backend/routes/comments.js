const express = require('express');
const { body } = require('express-validator');
const {
  getComments,
  addComment,
  updateComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// mergeParams allows access to :postId from the parent router
const router = express.Router({ mergeParams: true });

router.get('/', getComments);

router.post(
  '/',
  protect,
  [body('content', 'Comment content is required').notEmpty()],
  addComment
);

router.put('/:id', protect, updateComment);
router.delete('/:id', protect, deleteComment);

module.exports = router;
