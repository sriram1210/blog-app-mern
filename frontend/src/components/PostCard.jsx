import { Link } from 'react-router-dom';

const formatDate = (dateStr) => {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const PostCard = ({ post }) => {
  return (
    <article className="post-card">
      {post.coverImage && (
        <img src={post.coverImage} alt={post.title} className="post-card-image" />
      )}
      <div className="post-card-body">
        <h2 className="post-card-title">
          <Link to={`/posts/${post._id}`}>{post.title}</Link>
        </h2>
        <p className="post-card-summary">
          {post.summary || post.content.slice(0, 150) + '...'}
        </p>
        <div className="post-card-meta">
          <span>By {post.author?.username || 'Unknown'}</span>
          <span> · {formatDate(post.createdAt)}</span>
          <span> · {post.likes?.length || 0} likes</span>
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
      </div>
    </article>
  );
};

export default PostCard;
