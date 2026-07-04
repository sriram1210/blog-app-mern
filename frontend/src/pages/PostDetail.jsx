import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [postRes, commentsRes] = await Promise.all([
        api.get(`/posts/${id}`),
        api.get(`/posts/${id}/comments`),
      ]);
      setPost(postRes.data);
      setComments(commentsRes.data);
    } catch (err) {
      setError('Failed to load post.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleLike = async () => {
    if (!user) return navigate('/login');
    try {
      const { data } = await api.put(`/posts/${id}/like`);
      setPost((prev) => ({ ...prev, likes: data.likes }));
    } catch (err) {
      // silently ignore
    }
  };

  const handleDeletePost = async () => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${id}`);
      navigate('/');
    } catch (err) {
      setError('Failed to delete post.');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setCommentSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${id}/comments`, { content: newComment });
      setComments((prev) => [data, ...prev]);
      setNewComment('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add comment.');
    } finally {
      setCommentSubmitting(false);
    }
  };

  const startEditComment = (comment) => {
    setEditingCommentId(comment._id);
    setEditingCommentText(comment.content);
  };

  const cancelEditComment = () => {
    setEditingCommentId(null);
    setEditingCommentText('');
  };

  const handleUpdateComment = async (commentId) => {
    try {
      const { data } = await api.put(`/posts/${id}/comments/${commentId}`, {
        content: editingCommentText,
      });
      setComments((prev) => prev.map((c) => (c._id === commentId ? data : c)));
      cancelEditComment();
    } catch (err) {
      setError('Failed to update comment.');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/posts/${id}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      setError('Failed to delete comment.');
    }
  };

  if (loading) return <div className="container">Loading...</div>;
  if (error && !post) return <div className="container error-text">{error}</div>;
  if (!post) return null;

  const isAuthor = user && post.author?._id === user._id;
  const hasLiked = user && post.likes?.includes(user._id);

  return (
    <div className="container post-detail">
      {post.coverImage && <img src={post.coverImage} alt={post.title} className="post-detail-image" />}

      <h1>{post.title}</h1>
      <div className="post-detail-meta">
        <span>By {post.author?.username}</span>
        <span> · {formatDate(post.createdAt)}</span>
      </div>

      {post.tags?.length > 0 && (
        <div className="post-card-tags">
          {post.tags.map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="post-detail-content">
        {post.content.split('\n').map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <div className="post-detail-actions">
        <button className={`btn ${hasLiked ? 'btn-primary' : 'btn-secondary'}`} onClick={handleLike}>
          {hasLiked ? 'Liked' : 'Like'} ({post.likes?.length || 0})
        </button>

        {isAuthor && (
          <>
            <Link to={`/posts/${id}/edit`} className="btn btn-secondary">
              Edit
            </Link>
            <button className="btn btn-danger" onClick={handleDeletePost}>
              Delete
            </button>
          </>
        )}
      </div>

      <hr />

      <section className="comments-section">
        <h2>Comments ({comments.length})</h2>

        {user ? (
          <form onSubmit={handleAddComment} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              required
            />
            <button type="submit" className="btn btn-primary" disabled={commentSubmitting}>
              {commentSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        ) : (
          <p>
            <Link to="/login">Login</Link> to leave a comment.
          </p>
        )}

        {error && <p className="error-text">{error}</p>}

        <ul className="comment-list">
          {comments.map((comment) => {
            const isCommentAuthor = user && comment.author?._id === user._id;
            const canModify = isCommentAuthor || isAuthor;

            return (
              <li key={comment._id} className="comment-item">
                <div className="comment-header">
                  <strong>{comment.author?.username || 'Unknown'}</strong>
                  <span className="comment-date">{formatDate(comment.createdAt)}</span>
                </div>

                {editingCommentId === comment._id ? (
                  <div className="comment-edit">
                    <textarea
                      value={editingCommentText}
                      onChange={(e) => setEditingCommentText(e.target.value)}
                      rows={2}
                    />
                    <div className="comment-edit-actions">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleUpdateComment(comment._id)}
                      >
                        Save
                      </button>
                      <button className="btn btn-secondary btn-sm" onClick={cancelEditComment}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p>{comment.content}</p>
                    {canModify && (
                      <div className="comment-actions">
                        {isCommentAuthor && (
                          <button className="btn-link" onClick={() => startEditComment(comment)}>
                            Edit
                          </button>
                        )}
                        <button
                          className="btn-link btn-link-danger"
                          onClick={() => handleDeleteComment(comment._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </li>
            );
          })}
        </ul>

        {comments.length === 0 && <p>No comments yet. Be the first to comment!</p>}
      </section>
    </div>
  );
};

export default PostDetail;
