const express = require('express');
const { body } = require('express-validator');
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const commentRouter = require('./comments');

const router = express.Router();

// Nested route: /api/posts/:postId/comments
router.use('/:postId/comments', commentRouter);

router.get('/', getPosts);
router.get('/:id', getPostById);

router.post(
  '/',
  protect,
  [
    body('title', 'Title is required').notEmpty(),
    body('content', 'Content is required').notEmpty(),
  ],
  createPost
);

router.put('/:id', protect, updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/like', protect, toggleLike);

module.exports = router;
