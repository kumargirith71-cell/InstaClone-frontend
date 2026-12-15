import { useApp } from './context/AppContext';
import PostCard from './components/PostCard';

export function Posts() {
  const { posts, searchQuery, setIsCreateModalOpen, loading } = useApp();

  const filteredPosts = searchQuery
    ? posts.filter(
        (p) =>
          (p.caption && p.caption.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (p.username && p.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (p.hashtags &&
            p.hashtags.some((t) =>
              t && t.toLowerCase().includes(searchQuery.toLowerCase())
            ))
      )
    : posts;

  if (loading && (!posts || posts.length === 0)) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {[1, 2].map((n) => (
          <div
            key={n}
            className="post-card"
            style={{ padding: '16px', minHeight: '360px', opacity: 0.6 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              />
              <div style={{ width: '120px', height: '14px', backgroundColor: 'var(--bg-elevated)', borderRadius: '4px' }} />
            </div>
            <div
              style={{
                width: '100%',
                height: '380px',
                backgroundColor: 'var(--bg-elevated)',
                borderRadius: '8px',
              }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (!filteredPosts || filteredPosts.length === 0) {
    return (
      <div
        className="post-card"
        style={{
          textAlign: 'center',
          padding: '64px 24px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            border: '2px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px',
            color: 'var(--text-primary)',
          }}
        >
          <i className="bi bi-camera" style={{ fontSize: '38px' }}></i>
        </div>

        <h4 style={{ fontWeight: 700, fontSize: '20px', marginBottom: '8px', color: 'var(--text-primary)' }}>
          {searchQuery ? 'No Results Found' : 'No Posts in Feed'}
        </h4>

        <p
          style={{
            fontSize: '13.5px',
            color: 'var(--text-muted)',
            maxWidth: '380px',
            lineHeight: 1.5,
            marginBottom: '20px',
          }}
        >
          {searchQuery
            ? `We couldn't find any posts matching "${searchQuery}". Try searching for another username or tag.`
            : 'Only posts and users stored in your database are displayed. Share your first moment or follow active creators!'}
        </p>

        {!searchQuery && (
          <button
            className="btn-primary-blue"
            onClick={() => setIsCreateModalOpen(true)}
            style={{ padding: '8px 20px', fontSize: '13.5px' }}
          >
            Create New Post
          </button>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {filteredPosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}

export default Posts;
