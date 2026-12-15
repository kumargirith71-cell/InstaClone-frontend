import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CloseIcon, SearchIcon } from './Icons';
import { useNavigate } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import { userService } from '../services/api';

export const SearchDrawer = () => {
  const {
    isSearchDrawerOpen,
    setIsSearchDrawerOpen,
    searchQuery,
    setSearchQuery,
    suggestions,
    posts
  } = useApp();

  const navigate = useNavigate();
  const debouncedSearchQuery = useDebounce(searchQuery, 250);
  const [remoteUsers, setRemoteUsers] = useState([]);

  useEffect(() => {
    if (!debouncedSearchQuery || !debouncedSearchQuery.trim()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setRemoteUsers([]);
      return;
    }

    let isMounted = true;
    userService
      .searchUsers(debouncedSearchQuery.trim())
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
  }, [debouncedSearchQuery]);

  if (!isSearchDrawerOpen) return null;

  const localFilteredUsers = suggestions.filter(u =>
    (u.username && u.username.toLowerCase().includes((debouncedSearchQuery || '').toLowerCase())) ||
    (u.name && u.name.toLowerCase().includes((debouncedSearchQuery || '').toLowerCase()))
  );

  const filteredUsers = debouncedSearchQuery && remoteUsers.length > 0 ? remoteUsers : localFilteredUsers;

  const filteredPosts = debouncedSearchQuery
    ? posts.filter(p =>
        (p.caption && p.caption.toLowerCase().includes(debouncedSearchQuery.toLowerCase())) ||
        (p.username && p.username.toLowerCase().includes(debouncedSearchQuery.toLowerCase())) ||
        (p.hashtags && p.hashtags.some(tag => tag && tag.toLowerCase().includes(debouncedSearchQuery.toLowerCase())))
      )
    : [];

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 150,
        display: 'flex'
      }}
      onClick={() => setIsSearchDrawerOpen(false)}
    >
      <div
        style={{
          width: '397px',
          height: '100vh',
          backgroundColor: 'var(--bg-primary)',
          borderRight: '1px solid var(--border-color)',
          borderTopRightRadius: '16px',
          borderBottomRightRadius: '16px',
          padding: '24px 16px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: 'var(--popover-shadow)',
          marginLeft: 'var(--sidebar-width)',
          animation: 'fadeIn 0.2s ease-out'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <h4 style={{ margin: 0, fontWeight: 700, fontSize: '24px' }}>Search</h4>
          <button onClick={() => setIsSearchDrawerOpen(false)} style={{ color: 'var(--text-muted)' }}>
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Input */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            backgroundColor: 'var(--bg-input)',
            borderRadius: '8px',
            padding: '8px 14px',
            gap: '10px',
            marginBottom: '20px'
          }}
        >
          <SearchIcon size={16} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search accounts, tags, captions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: '14px'
            }}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} style={{ color: 'var(--text-muted)' }}>
              <i className="bi bi-x-circle-fill"></i>
            </button>
          )}
        </div>

        <hr style={{ borderColor: 'var(--border-subtle)', margin: '0 0 16px 0' }} />

        {/* Search Results */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
              {searchQuery ? 'Results' : 'Recent Searches'}
            </span>
            {!searchQuery && (
              <span style={{ color: 'var(--accent-blue)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Clear all
              </span>
            )}
          </div>

          {/* Accounts match */}
          {filteredUsers.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Accounts</span>
              {filteredUsers.map((u) => (
                <div
                  key={u.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease'
                  }}
                  className="sidebar-item"
                  onClick={() => {
                    navigate('/profile');
                    setIsSearchDrawerOpen(false);
                  }}
                >
                  {u.profilePic ? (
                    <img
                      src={u.profilePic}
                      alt={u.username}
                      style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        backgroundColor: 'var(--bg-elevated)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--text-muted)'
                      }}
                    >
                      <i className="bi bi-person-fill" style={{ fontSize: '18px' }}></i>
                    </div>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontWeight: 600, fontSize: '13.5px' }}>{u.username}</span>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{u.name || u.subtitle}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Posts match */}
          {searchQuery && filteredPosts.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Matching Posts</span>
              {filteredPosts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '8px',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                  className="sidebar-item"
                  onClick={() => {
                    navigate('/');
                    setIsSearchDrawerOpen(false);
                  }}
                >
                  <img
                    src={p.image}
                    alt="post"
                    style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                    <span style={{ fontWeight: 600, fontSize: '13px' }}>@{p.username}</span>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {p.caption}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {searchQuery && filteredUsers.length === 0 && filteredPosts.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '40px' }}>
              <p>No results found for "{searchQuery}"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchDrawer;
