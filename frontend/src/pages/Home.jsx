import { useState, useEffect } from 'react';
import api from '../api/axios';
import PostCard from '../components/PostCard';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPosts = async (pageNum = 1, searchTerm = '') => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/posts', {
        params: { page: pageNum, limit: 6, search: searchTerm || undefined },
      });
      setPosts(data.posts);
      setPage(data.page);
      setPages(data.pages);
    } catch (err) {
      setError('Failed to load posts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(1, search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts(1, search);
  };

  return (
    <div className="container">
      <div className="page-header">
        <h1>Latest Posts</h1>
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary">
            Search
          </button>
        </form>
      </div>

      {loading && <p>Loading posts...</p>}
      {error && <p className="error-text">{error}</p>}

      {!loading && posts.length === 0 && <p>No posts found.</p>}

      <div className="post-grid">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>

      {pages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => fetchPosts(page - 1, search)}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button disabled={page >= pages} onClick={() => fetchPosts(page + 1, search)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Home;
