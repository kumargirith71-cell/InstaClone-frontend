import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Sidebar from './Sidebar';
import { SearchIcon, ExploreIcon } from './components/Icons';
import { useDebounce } from './hooks/useDebounce';
import { userService } from './services/api';
import CreatePostModal from './components/CreatePostModal';
import NotificationsPopover from './components/NotificationsPopover';
import PostOptionsModal from './components/PostOptionsModal';
import EditProfileModal from './components/EditProfileModal';
import FollowersModal from './components/FollowersModal';
import FollowingModal from './components/FollowingModal';
import PostDetailModal from './components/PostDetailModal';
import ToastContainer from './components/ToastContainer';
import SeoHead from './components/common/SeoHead';

export function Explore() {
  const navigate = useNavigate();
  const {
    profile,
    posts,
    suggestions,
    toggleFollow,
    setSelectedPostDetail,
  } = useApp();

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 250);
  const [remoteUsers, setRemoteUsers] = useState([]);

  useEffect(() => {
    if (!debouncedQuery || !debouncedQuery.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRemoteUsers([]);
      return;
    }

    let isMounted = true;
    userService
      .searchUsers(debouncedQuery.trim())
      .then((res) => {
        if (isMounted && res.data && Array.isArray(res.data)) {
          setRemoteUsers(res.data);
        }
      })
      .catch(() => {
        if (isMounted) setRemoteUsers([]);
      });

    return () => {
      isMounted = false;
    };
  }, [debouncedQuery]);

  const trimmedQuery = debouncedQuery.trim().toLowerCase();
  const displayQuery = debouncedQuery.trim();
  const exploreCanonical = displayQuery
    ? `/explore?q=${encodeURIComponent(displayQuery)}`
    : '/explore';
  const exploreTitle = displayQuery
    ? `Search: "${displayQuery}" • Explore • Instagram`
    : 'Explore • Instagram';
  const exploreDescription = displayQuery
    ? `Search results for "${displayQuery}" across accounts, posts, hashtags, and locations on Instagram.`
    : 'Discover trending photos, creators, hashtags, and locations on Instagram Explore.';

  // Filter matching accounts when user types a search query
  const matchingUsers = useMemo(() => {
    if (!trimmedQuery) return [];
    if (remoteUsers.length > 0) return remoteUsers;
    return (suggestions || []).filter(
      (u) =>
        (u.username && u.username.toLowerCase().includes(trimmedQuery)) ||
        (u.name && u.name.toLowerCase().includes(trimmedQuery))
    );
  }, [trimmedQuery, remoteUsers, suggestions]);

  // Suggest posts from other users first, or filter posts when searching
  const explorePosts = useMemo(() => {
    const allPosts = posts || [];
    if (trimmedQuery) {
      return allPosts.filter(
        (p) =>
          (p.username && p.username.toLowerCase().includes(trimmedQuery)) ||
          (p.caption && p.caption.toLowerCase().includes(trimmedQuery)) ||
          (p.location && p.location.toLowerCase().includes(trimmedQuery)) ||
          (p.hashtags &&
            p.hashtags.some((tag) => tag && tag.toLowerCase().includes(trimmedQuery)))
      );
    }

    // Prioritize other users' posts as suggested explore content
    const othersPosts = allPosts.filter((p) => p.username !== profile?.username);
    const ownPosts = allPosts.filter((p) => p.username === profile?.username);
    return [...othersPosts, ...ownPosts];
  }, [posts, trimmedQuery, profile?.username]);

  return (
    <div className="app-container">
      <SeoHead
        title={exploreTitle}
        description={exploreDescription}
        canonical={exploreCanonical}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: displayQuery ? `Explore search results for ${displayQuery}` : 'Explore Instagram',
          description: exploreDescription,
          url: `${window.location.origin}${exploreCanonical}`,
        }}
      />
      <Sidebar />

      <main className="main-content">
        <div className="profile-page-container" style={{ maxWidth: '935px' }}>
          {/* Explore Header & Search Bar */}
          <div
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '16px',
              padding: '20px 24px',
              marginBottom: '24px',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <ExploreIcon size={22} color="var(--accent-blue)" />
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Explore
              </h2>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                padding: '10px 14px',
                gap: '10px',
              }}
            >
              <SearchIcon size={18} color="var(--accent-blue)" />
              <input
                type="text"
                placeholder="Search users, captions, tags, or locations..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  style={{ color: 'var(--text-muted)', fontSize: '16px' }}
                  aria-label="Clear search"
                >
                  <i className="bi bi-x-circle-fill"></i>
                </button>
              )}
            </div>
          </div>

          {/* Matching Accounts (when searching) */}
          {trimmedQuery && matchingUsers.length > 0 && (
            <div
              style={{
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                padding: '16px 20px',
                marginBottom: '24px',
                boxShadow: 'var(--card-shadow)',
              }}
            >
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  marginBottom: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Accounts
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {matchingUsers.map((user) => (
                  <div
                    key={user.id || user.username}
                    className="suggestion-row"
                    style={{ padding: '8px 10px' }}
                  >
                    <div
                      className="suggestion-user"
                      onClick={() => navigate(`/profile/${user.username}`)}
                    >
                      {user.profilePic ? (
                        <img
                          src={user.profilePic}
                          alt={user.username}
                          className="suggestion-avatar"
                        />
                      ) : (
                        <div
                          className="suggestion-avatar"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'var(--bg-secondary)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <i className="bi bi-person-fill"></i>
                        </div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                          {user.username}
                        </span>
                        <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                          {user.name || 'Instagram User'}
                        </span>
                      </div>
                    </div>

                    {user.username !== profile?.username && (
                      <button
                        className={`follow-btn ${user.isFollowing ? 'following' : ''}`}
                        onClick={() => toggleFollow(user.id, user.username)}
                      >
                        {user.isFollowing ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggested / Filtered Posts Grid */}
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              marginBottom: '14px',
            }}
          >
            {trimmedQuery ? `Posts matching "${debouncedQuery.trim()}"` : 'Suggested posts for you'}
          </div>

          {explorePosts.length > 0 ? (
            <div className="profile-posts-grid">
              {explorePosts.map((post) => (
                <div
                  key={post.id}
                  className="grid-post-item"
                  onClick={() => setSelectedPostDetail(post)}
                >
                  <img
                    src={post.image}
                    alt={post.caption || `Post by @${post.username}`}
                    className="grid-post-img"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="grid-post-overlay" style={{ flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '24px' }}>
                      <span className="grid-stat">
                        <i className="bi bi-heart-fill"></i>
                        {post.likes || 0}
                      </span>
                      <span className="grid-stat">
                        <i className="bi bi-chat-fill"></i>
                        {post.comments || 0}
                      </span>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 500, opacity: 0.9 }}>
                      @{post.username}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '60px 20px',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border-color)',
                borderRadius: '16px',
                color: 'var(--text-muted)',
              }}
            >
              <i className="bi bi-compass" style={{ fontSize: '42px', color: 'var(--accent-blue)' }}></i>
              <h5 style={{ marginTop: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                No matching posts found
              </h5>
              <p style={{ fontSize: '13.5px', margin: 0 }}>
                Try searching for another username, hashtag, or caption.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Global Modals & Notifications */}
      <CreatePostModal />
      <NotificationsPopover />
      <PostOptionsModal />
      <EditProfileModal />
      <FollowersModal />
      <FollowingModal />
      <PostDetailModal />
      <ToastContainer />
    </div>
  );
}

export default Explore;
