import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { CloseIcon, SearchIcon } from './Icons';

export const FollowingModal = ({ customList = null, title = 'Following' }) => {
  const navigate = useNavigate();
  const {
    isFollowingOpen,
    setIsFollowingOpen,
    following,
    toggleFollow,
    profile,
  } = useApp();
  const [filterText, setFilterText] = useState('');

  if (!isFollowingOpen) return null;

  const sourceList = customList !== null ? customList : following;
  const filteredFollowing = (sourceList || []).filter(
    (u) =>
      u.username.toLowerCase().includes(filterText.toLowerCase()) ||
      (u.name && u.name.toLowerCase().includes(filterText.toLowerCase()))
  );

  return (
    <div className="modal-overlay" onClick={() => setIsFollowingOpen(false)}>
      <div
        className="modal-card"
        style={{ width: '90%', maxWidth: '420px', maxHeight: '80vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ width: '24px' }}></div>
          <span style={{ fontWeight: 600 }}>{title}</span>
          <button
            style={{ color: 'var(--text-muted)' }}
            onClick={() => setIsFollowingOpen(false)}
          >
            <CloseIcon size={20} />
          </button>
        </div>

        {/* Search */}
        <div style={{ padding: '12px 16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-input)',
              borderRadius: '8px',
              padding: '6px 12px',
              gap: '8px',
            }}
          >
            <SearchIcon size={14} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search following..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              style={{
                flex: 1,
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--text-primary)',
                fontSize: '13px',
              }}
            />
          </div>
        </div>

        <hr style={{ borderColor: 'var(--border-subtle)', margin: '0' }} />

        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px', maxHeight: '350px' }}>
          {filteredFollowing.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredFollowing.map((u) => (
                <div
                  key={u.id || u.username}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      setIsFollowingOpen(false);
                      navigate(`/profile/${u.username}`);
                    }}
                  >
                    {u.profilePic ? (
                      <img
                        src={u.profilePic}
                        alt={u.username}
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--bg-elevated)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <i className="bi bi-person-fill" style={{ fontSize: '20px' }}></i>
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600, fontSize: '13.5px' }}>
                        {u.username}
                      </span>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {u.name || 'Instagram User'}
                      </span>
                    </div>
                  </div>

                  {u.username !== profile?.username && (
                    <button
                      className="btn-secondary-ig"
                      style={{ padding: '5px 14px', fontSize: '12.5px' }}
                      onClick={() => toggleFollow(u.id, u.username, u.isFollowing ?? true)}
                    >
                      {u.isFollowing === false ? 'Follow' : 'Following'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div
              style={{
                textAlign: 'center',
                padding: '32px 0',
                color: 'var(--text-muted)',
                fontSize: '13.5px',
              }}
            >
              Not following anyone yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FollowingModal;
